import { jsPDF } from 'jspdf'
import { MonthSummary, ShareGroup, SummaryRow } from '../types/summary'

// A plain month summary, in the same style as the receipt PDF:
// the month's table (date, description, debit, credit, balance) and the owners' shares under it.
// Amounts can be negative, e.g. a month with big outcomes.
// All positions are in millimetres on an A4 page (210 x 297).
const LEFT = 15
const RIGHT = 195
const PAGE_BOTTOM = 280      // a new page starts below this
const NEW_PAGE_TOP = 20
const ROW_HEIGHT = 6
const LINE_HEIGHT = 3.8      // between the lines of a long description that wraps
const CELL_PADDING = 1.8
const FONT_SIZE = 9

// The left edge of each column, then the table's right edge
const MONTH_COLUMNS = [
  { title: 'Date', left: LEFT, alignRight: false },
  { title: 'Description', left: 40, alignRight: false },
  { title: 'Debit', left: 120, alignRight: true },
  { title: 'Credit', left: 145, alignRight: true },
  { title: 'Balance', left: 170, alignRight: true }
]

const SHARE_COLUMNS = [
  { title: 'Dentists', left: LEFT, alignRight: false },
  { title: 'Income', left: 52, alignRight: true },
  { title: 'Outcomes', left: 79, alignRight: true },
  { title: 'After outcomes', left: 106, alignRight: true },
  { title: 'Christy', left: 136, alignRight: true },
  { title: 'Patrick', left: 166, alignRight: true }
]

type Column = { title: string, left: number, alignRight: boolean }

// e.g. 2026-12 -> December 2026
const monthName = (month: string) => {
  const [year, monthNumber] = month.split('-').map(Number)
  return new Date(year, monthNumber - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
}

// The date comes as YYYY-MM-DD. Built from its parts so the timezone can never shift it by a day.
const formatDate = (date: string) => {
  const [year, month, day] = date.split('-').map(Number)
  return new Date(year, month - 1, day).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

// e.g. 1,480.00 and -30.00
const formatAmount = (amount: number) =>
  amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

// Income: patient, dentist, work, units x unit cost. Outcome: its title. The same text as the page.
const describeRow = (row: SummaryRow) => {
  if (row.type === 'outcome') return row.title ?? ''
  return [row.patient_name, row.dentist_name, row.work_name, `${row.quantity} × $${row.unit_price}`].filter(Boolean).join(' · ')
}

// e.g. Christy's dentists, or Owner not set
const groupLabel = (group: ShareGroup) => (group.owner ? `${group.owner}'s dentists` : 'Owner not set')

// e.g. 800.00 (80%)
const shareCell = (amount: number, percent: number | null) =>
  percent === null ? '-' : `${formatAmount(amount)} (${Math.round(percent * 100) / 100}%)`

export function saveSummaryPdf(summary: MonthSummary) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  const title = monthName(summary.month)
  let y = 0

  const columnRight = (columns: Column[], index: number) => (index + 1 < columns.length ? columns[index + 1].left : RIGHT)
  const columnWidth = (columns: Column[], index: number) => columnRight(columns, index) - columns[index].left - CELL_PADDING * 2

  const setText = (bold = false) => {
    doc.setFont('helvetica', bold ? 'bold' : 'normal')
    doc.setFontSize(FONT_SIZE)
    doc.setTextColor(0)
  }

  // A box around each cell of the row, like the cells of a spreadsheet. fromColumn leaves the first columns out.
  const drawCellBorders = (columns: Column[], top: number, height: number, fromColumn = 0) => {
    doc.setDrawColor(0)
    doc.setLineWidth(0.2)
    columns.forEach((column, index) => {
      if (index >= fromColumn) doc.rect(column.left, top, columnRight(columns, index) - column.left, height)
    })
  }

  const cellText = (columns: Column[], index: number, text: string, textY: number) => {
    const column = columns[index]
    if (column.alignRight) doc.text(text, columnRight(columns, index) - CELL_PADDING, textY, { align: 'right' })
    else doc.text(text, column.left + CELL_PADDING, textY)
  }

  // A row of plain text cells, e.g. the headings or a total
  const drawSimpleRow = (columns: Column[], texts: string[], bold: boolean) => {
    setText(bold)
    drawCellBorders(columns, y, ROW_HEIGHT)
    texts.forEach((text, index) => cellText(columns, index, text, y + 4.2))
    y += ROW_HEIGHT
  }

  const drawHeadings = (columns: Column[]) => drawSimpleRow(columns, columns.map(column => column.title), true)

  const startNewPage = (columns: Column[]) => {
    doc.addPage()
    y = NEW_PAGE_TOP
    drawHeadings(columns)
  }

  // ---- Top: name on the left, month on the right ----
  doc.setTextColor(0)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(12)
  doc.text('Christy Dental', LEFT, 22)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)
  doc.text(`Summary: ${title}`, RIGHT, 22, { align: 'right' })

  // ---- The month's table ----
  y = 34
  drawHeadings(MONTH_COLUMNS)

  // The date is written once for each day, in one tall cell next to that day's lines.
  // When a day goes onto the next page, the date is written again there.
  let dateCellTop = y
  let dateCellDay: string | null = null
  const closeDateCell = () => {
    if (dateCellDay === null) return
    doc.setDrawColor(0)
    doc.setLineWidth(0.2)
    doc.rect(MONTH_COLUMNS[0].left, dateCellTop, columnRight(MONTH_COLUMNS, 0) - MONTH_COLUMNS[0].left, y - dateCellTop)
    setText(true)
    doc.text(formatDate(dateCellDay), MONTH_COLUMNS[0].left + CELL_PADDING, dateCellTop + 4.2)
    dateCellDay = null
  }

  summary.rows.forEach(row => {
    setText()
    const descriptionLines: string[] = doc.splitTextToSize(describeRow(row), columnWidth(MONTH_COLUMNS, 1))
    const rowHeight = ROW_HEIGHT + (descriptionLines.length - 1) * LINE_HEIGHT

    if (y + rowHeight > PAGE_BOTTOM) {
      closeDateCell()
      startNewPage(MONTH_COLUMNS)
    }

    if (dateCellDay !== row.day) {
      closeDateCell()
      dateCellTop = y
      dateCellDay = row.day
    }

    setText()
    drawCellBorders(MONTH_COLUMNS, y, rowHeight, 1)
    const textY = y + 4.2
    descriptionLines.forEach((line, index) => doc.text(line, MONTH_COLUMNS[1].left + CELL_PADDING, textY + index * LINE_HEIGHT))
    cellText(MONTH_COLUMNS, 2, row.type === 'income' ? formatAmount(row.amount) : '', textY)
    cellText(MONTH_COLUMNS, 3, row.type === 'outcome' ? formatAmount(row.amount) : '', textY)
    cellText(MONTH_COLUMNS, 4, formatAmount(row.balance), textY)
    y += rowHeight
  })
  closeDateCell()

  if (summary.rows.length === 0) {
    drawSimpleRow(MONTH_COLUMNS, ['', 'No income or outcomes this month.', '', '', ''], false)
  }

  if (y + ROW_HEIGHT > PAGE_BOTTOM) startNewPage(MONTH_COLUMNS)
  drawSimpleRow(MONTH_COLUMNS, [
    '',
    'TOTAL',
    formatAmount(summary.total_income),
    formatAmount(summary.total_outcome),
    formatAmount(summary.closing_balance)
  ], true)

  // ---- Shares ----
  const sharesHeight = 12 + ROW_HEIGHT * (summary.shares.groups.length + 2) + 8
  y += 12
  if (y + sharesHeight > PAGE_BOTTOM) {
    doc.addPage()
    y = NEW_PAGE_TOP + 6
  }

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(11)
  doc.setTextColor(0)
  doc.text('Shares', LEFT, y)
  y += 4

  drawHeadings(SHARE_COLUMNS)
  summary.shares.groups.forEach(group => {
    drawSimpleRow(SHARE_COLUMNS, [
      groupLabel(group),
      formatAmount(group.income),
      formatAmount(group.outcome),
      formatAmount(group.net),
      shareCell(group.christy, group.christy_percent),
      shareCell(group.patrick, group.patrick_percent)
    ], false)
  })
  drawSimpleRow(SHARE_COLUMNS, [
    'Total',
    formatAmount(summary.shares.total.income),
    formatAmount(summary.shares.total.outcome),
    formatAmount(summary.shares.total.net),
    formatAmount(summary.shares.total.christy),
    formatAmount(summary.shares.total.patrick)
  ], true)

  doc.setFont('helvetica', 'italic')
  doc.setFontSize(8.5)
  doc.text(`Split used since ${monthName(summary.shares.start_month)}. All outcomes are taken from the income of Christy's dentists, then what is left is split.`, LEFT, y + 5)

  // e.g. Summary_December_2026.pdf
  doc.save(`Summary_${title.replace(/\s+/g, '_')}.pdf`)
}
