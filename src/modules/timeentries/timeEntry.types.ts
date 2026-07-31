export interface TimeEntry {
  id: number;
  matterId: number;
  /** Who did the work. */
  feeEarnerId: number;
  /** The day the work was done. */
  workedOn: string;
  /** Six-minute units; ten units is an hour. */
  units: number;
  /** What was done, for the bill. */
  narrative: string;
  /** The units at the fee earner's rate, fixed when recorded. */
  amountPence: number;
  createdAt: string;
  updatedAt: string;
}

export interface TimeEntryRow {
  id: number;
  matter_id: number;
  fee_earner_id: number;
  worked_on: string;
  units: number;
  narrative: string;
  amount_pence: number;
  created_at: string;
  updated_at: string;
}

export interface TimeEntryDraft {
  feeEarnerId: number;
  workedOn: string;
  units: number;
  narrative: string;
}

export interface NewTimeEntry extends TimeEntryDraft {
  matterId: number;
  amountPence: number;
}
