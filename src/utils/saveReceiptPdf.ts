import { jsPDF } from 'jspdf'
import { Receipt } from '../types/receipt'

// A plain receipt: name and date at the top, who it is billed to, a table of the lines and the total.
// All positions are in millimetres on an A4 page (210 x 297).
const LEFT = 26
const RIGHT = 170
const INFO_LEFT = 120        // "Date:" and "Bill to:" start here
const PAGE_BOTTOM = 275      // a new page starts below this
const ROW_HEIGHT = 5.6
const LINE_HEIGHT = 3.8      // between the lines of a long name that wraps
const CELL_PADDING = 1.6
const FONT_SIZE = 9

// The left edge of each table column, then the table's right edge
const COLUMNS = [
  { title: 'Patient Name', left: LEFT },
  { title: 'Type of work', left: 59 },
  { title: 'Unit', left: 94 },
  { title: 'Unit Cost', left: 111 },
  { title: 'Amount', left: 142 }
]

// The date comes as YYYY-MM-DD. Built from its parts so the timezone can never shift it by a day.
const toDate = (date: string) => {
  const [year, month, day] = date.split('-').map(Number)
  return new Date(year, month - 1, day)
}

// e.g. November 27, 2026
const longDate = (date: Date) => date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })

const isLastDayOfMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate() === date.getDate()

// What follows "Date:", from the receipt's From and To:
// - a whole month (1st to last day) -> November 2026
// - both dates -> November 1, 2026 - November 15, 2026
// - one date -> November 27, 2026
// - none -> today's date
const receiptDateText = (receipt: Receipt) => {
  const from = receipt.receipt_from_date ? toDate(receipt.receipt_from_date) : null
  const to = receipt.receipt_to_date ? toDate(receipt.receipt_to_date) : null

  if (from && to) {
    const wholeMonth = from.getDate() === 1 && isLastDayOfMonth(to) &&
      from.getMonth() === to.getMonth() && from.getFullYear() === to.getFullYear()
    if (wholeMonth) return from.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    if (from.getTime() === to.getTime()) return longDate(from)
    return `${longDate(from)} - ${longDate(to)}`
  }
  return longDate(from ?? to ?? new Date())
}

// The date in the file name, e.g. 27-11-26: the To date, else the From date, else today
const fileNameDate = (receipt: Receipt) => {
  const date = receipt.receipt_to_date ? toDate(receipt.receipt_to_date)
    : receipt.receipt_from_date ? toDate(receipt.receipt_from_date)
    : new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${pad(date.getDate())}-${pad(date.getMonth() + 1)}-${String(date.getFullYear()).slice(-2)}`
}

// Adds "Dr." in front of the dentist's name, unless it already starts with Dr
const billToName = (name: string) => (/^dr\b/i.test(name.trim()) ? name.trim() : `Dr. ${name.trim()}`)

// e.g. 1250 -> 1,250.00
const formatAmount = (amount: string) =>
  Number(amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

export function saveReceiptPdf(receipt: Receipt) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  const billTo = billToName(receipt.dentist_name)
  let y = 0

  const columnRight = (index: number) => (index + 1 < COLUMNS.length ? COLUMNS[index + 1].left : RIGHT)
  const columnWidth = (index: number) => columnRight(index) - COLUMNS[index].left - CELL_PADDING * 2

  // A box around every cell of the row, like the cells of a spreadsheet
  const drawCellBorders = (top: number, height: number) => {
    doc.setDrawColor(0)
    doc.setLineWidth(0.2)
    COLUMNS.forEach((column, index) => doc.rect(column.left, top, columnRight(index) - column.left, height))
  }

  // Money as in a spreadsheet: the $ on the left of the cell, the amount on the right
  const moneyCell = (index: number, amount: string, textY: number) => {
    doc.text('$', COLUMNS[index].left + CELL_PADDING, textY)
    doc.text(formatAmount(amount), columnRight(index) - CELL_PADDING, textY, { align: 'right' })
  }

  const drawTableHeader = () => {
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(FONT_SIZE)
    doc.setTextColor(0)
    drawCellBorders(y, ROW_HEIGHT)
    COLUMNS.forEach(column => doc.text(column.title, column.left + CELL_PADDING, y + 4))
    y += ROW_HEIGHT
  }

  // ---- Top: name on the left, date on the right ----
  doc.setTextColor(0)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(12)
  doc.text('Christy Dental', LEFT, 30)

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8.5)
  doc.text(`Receipt #${receipt.receipt_number}`, LEFT, 35)

  doc.setFontSize(10)
  doc.text(`Date: ${receiptDateText(receipt)}`, INFO_LEFT, 30)

  // ---- Bill to ----
  doc.text('Bill to:', INFO_LEFT, 48)
  const billToLines: string[] = doc.splitTextToSize(billTo, RIGHT + 25 - (INFO_LEFT + 18))
  billToLines.forEach((line, index) => doc.text(line, INFO_LEFT + 18, 48 + index * 5))

  // ---- Table, oldest line first ----
  y = Math.max(62, 48 + billToLines.length * 5 + 9)
  drawTableHeader()

  receipt.ReceiptWorks.forEach(line => {
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(FONT_SIZE)
    const patientLines: string[] = doc.splitTextToSize(line.patient_name || '', columnWidth(0))
    const workLines: string[] = doc.splitTextToSize(line.work_name, columnWidth(1))
    const textLines = Math.max(1, patientLines.length, workLines.length)
    const rowHeight = ROW_HEIGHT + (textLines - 1) * LINE_HEIGHT

    if (y + rowHeight > PAGE_BOTTOM) {
      doc.addPage()
      y = 20
      drawTableHeader()
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(FONT_SIZE)
    }

    drawCellBorders(y, rowHeight)
    const textY = y + 4
    patientLines.forEach((text, index) => doc.text(text, COLUMNS[0].left + CELL_PADDING, textY + index * LINE_HEIGHT))
    workLines.forEach((text, index) => doc.text(text, COLUMNS[1].left + CELL_PADDING, textY + index * LINE_HEIGHT))
    doc.text(String(line.quantity), columnRight(2) - CELL_PADDING, textY, { align: 'right' })
    moneyCell(3, line.unit_price, textY)
    moneyCell(4, line.line_total, textY)

    y += rowHeight
  })

  // ---- Total ----
  y += 18
  if (y > PAGE_BOTTOM) {
    doc.addPage()
    y = 30
  }
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(10)
  doc.text('Total Amount:', INFO_LEFT + 4, y)
  doc.setFont('helvetica', 'normal')
  doc.text(`$  ${formatAmount(receipt.receipt_total_amount)}`, RIGHT - CELL_PADDING, y, { align: 'right' })

  // e.g. Receipt_To_Dr_Ralph_Wak_27-11-26.pdf
  const safeName = billTo.replace(/\./g, '').replace(/[^A-Za-z0-9]+/g, '_').replace(/^_+|_+$/g, '')
  doc.save(`Receipt_To_${safeName}_${fileNameDate(receipt)}.pdf`)
}
