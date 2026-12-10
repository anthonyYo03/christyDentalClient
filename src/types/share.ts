// How Christy and Patrick split the income of their dentists, from a month onwards.
// Each change is a new split with its own start month, so earlier months keep theirs.
export interface Share {
    share_id: number,
    start_month: string,                         // YYYY-MM
    christy_dentists_christy_percent: string,    // Christy's dentists: Christy takes this %, Patrick the rest
    patrick_dentists_patrick_percent: string,    // Patrick's dentists: Patrick takes this %, Christy the rest
    createdAt: string,
    updatedAt: string
}

// What the "get shares" route returns
export interface SharesResponse {
    this_month: string,     // YYYY-MM, the server's current month
    shares: Share[]         // newest first
}

export interface ShareData {
    start_month: string,
    christy_dentists_christy_percent: string,
    patrick_dentists_patrick_percent: string
}

export interface ShareFormProps {
    share: ShareData,
    setShare: (share: ShareData) => void,
    thisMonth: string,
    onSubmit: (share: ShareData) => void,
    saving: boolean,
    submitLabel: string,
    savingLabel: string,
    cancelTo: string
}
