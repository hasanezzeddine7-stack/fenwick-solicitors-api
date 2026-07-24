export interface Office {
  id: number;
  /** Short office code. */
  code: string;
  name: string;
  /** Where the office is. */
  town: string;
  /** The day the office opened. */
  openedOn: string;
  createdAt: string;
  updatedAt: string;
}

export interface OfficeRow {
  id: number;
  code: string;
  name: string;
  town: string;
  opened_on: string;
  created_at: string;
  updated_at: string;
}

export interface OfficeDraft {
  code: string;
  name: string;
  town: string;
  openedOn: string;
}

export type NewOffice = OfficeDraft;
