/** Whether the undertaking still binds. */
export type UndertakingStatus = 'outstanding' | 'discharged';

export const UNDERTAKING_STATUSES: UndertakingStatus[] = ['outstanding', 'discharged'];

export interface Undertaking {
  id: number;
  matterId: number;
  /** The day it was given. */
  givenOn: string;
  /** What was undertaken, in the words given. */
  wording: string;
  status: UndertakingStatus;
  createdAt: string;
  updatedAt: string;
}

export interface UndertakingRow {
  id: number;
  matter_id: number;
  given_on: string;
  wording: string;
  status: UndertakingStatus;
  created_at: string;
  updated_at: string;
}

export interface UndertakingDraft {
  givenOn: string;
  wording: string;
}

export interface NewUndertaking extends UndertakingDraft {
  matterId: number;
}
