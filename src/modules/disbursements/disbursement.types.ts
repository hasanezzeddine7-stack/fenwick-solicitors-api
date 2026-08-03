export interface Disbursement {
  id: number;
  matterId: number;
  /** The day the cost was incurred. */
  incurredOn: string;
  /** What it was paid for. */
  description: string;
  /** What it cost, in whole pence - passed on at cost. */
  amountPence: number;
  createdAt: string;
  updatedAt: string;
}

export interface DisbursementRow {
  id: number;
  matter_id: number;
  incurred_on: string;
  description: string;
  amount_pence: number;
  created_at: string;
  updated_at: string;
}

export interface DisbursementDraft {
  incurredOn: string;
  description: string;
  amountPence: number;
}

export interface NewDisbursement extends DisbursementDraft {
  matterId: number;
}
