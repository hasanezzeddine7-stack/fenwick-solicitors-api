export interface FeeEarner {
  id: number;
  officeId: number;
  /** The SRA registration number. */
  sraNumber: string;
  name: string;
  /** Their grade in the firm. */
  grade: 'partner' | 'associate' | 'trainee' | 'paralegal';
  /** Charged out per hour, in whole pence. */
  hourlyRatePence: number;
  createdAt: string;
  updatedAt: string;
}

export interface FeeEarnerRow {
  id: number;
  office_id: number;
  sra_number: string;
  name: string;
  grade: 'partner' | 'associate' | 'trainee' | 'paralegal';
  hourly_rate_pence: number;
  created_at: string;
  updated_at: string;
}

export interface FeeEarnerDraft {
  sraNumber: string;
  name: string;
  grade: 'partner' | 'associate' | 'trainee' | 'paralegal';
  hourlyRatePence: number;
}

export interface NewFeeEarner extends FeeEarnerDraft {
  officeId: number;
}

export interface FeeEarnerPatch {
  grade?: 'partner' | 'associate' | 'trainee' | 'paralegal';
  hourlyRatePence?: number;
}
