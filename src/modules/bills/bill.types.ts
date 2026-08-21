export interface Bill {
  id: number;
  /** The matter being billed. */
  matterId: number;
  /** The bill number. */
  number: string;
  /** The day the bill was raised. */
  raisedOn: string;
  /** The time recorded, totalled. */
  profitCostsPence: number;
  /** VAT on the profit costs. */
  vatPence: number;
  /** Disbursements, at cost, no VAT. */
  disbursementsPence: number;
  /** Profit costs, VAT and disbursements. */
  totalPence: number;
  createdAt: string;
  updatedAt: string;
}

export interface BillRow {
  id: number;
  matter_id: number;
  number: string;
  raised_on: string;
  profit_costs_pence: number;
  vat_pence: number;
  disbursements_pence: number;
  total_pence: number;
  created_at: string;
  updated_at: string;
}

export interface BillDraft {
  matterId: number;
  number: string;
  raisedOn: string;
}

export interface NewBill extends BillDraft {
  profitCostsPence: number;
  vatPence: number;
  disbursementsPence: number;
  totalPence: number;
}
