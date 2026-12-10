// One month in the Summary list
export interface SummaryMonth {
    month: string,              // YYYY-MM
    income: number,
    outcome: number,
    closing_balance: number     // the month's own balance: its income minus its outcomes
}

// One line of a month's table: an income adds to the balance, an outcome takes away from it
export interface SummaryRow {
    type: 'income' | 'outcome',
    id: number,                 // the income's or outcome's id, to open it
    day: string,                // the issued date, YYYY-MM-DD
    amount: number,
    balance: number,            // the balance after this line
    // income only
    patient_name?: string | null,
    dentist_name?: string,
    work_name?: string,
    quantity?: number,
    unit_price?: string,
    // outcome only
    title?: string
}

// One line of the owners' table: one owner's dentists and how their money is split.
// All the month's outcomes are taken from the income of Christy's dentists; Patrick's dentists have none.
// net (income - outcome) is what is split, and can be negative.
// owner is null for dentists whose owner is not set yet: their income is not split.
export interface ShareGroup {
    owner: 'Christy' | 'Patrick' | null,
    christy_percent: number | null,
    patrick_percent: number | null,
    income: number,
    outcome: number,
    net: number,
    christy: number,
    patrick: number
}

export interface ShareTotal {
    income: number,
    outcome: number,
    net: number,
    christy: number,
    patrick: number
}

// How the month's money is split between Christy and Patrick
export interface MonthShares {
    start_month: string,        // YYYY-MM, when the split used for this month started
    groups: ShareGroup[],
    total: ShareTotal
}

export interface MonthSummary {
    month: string,
    rows: SummaryRow[],         // oldest first
    total_income: number,
    total_outcome: number,
    closing_balance: number,
    shares: MonthShares
}
