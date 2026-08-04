/** Where the hearing has got to. */
export type HearingStatus = 'listed' | 'attended' | 'adjourned' | 'vacated';

export const HEARING_STATUSES: HearingStatus[] = ['listed', 'attended', 'adjourned', 'vacated'];

export interface Hearing {
  id: number;
  matterId: number;
  /** The day it is listed for. */
  listedFor: string;
  /** Which court. */
  court: string;
  /** What the hearing is for. */
  note: string;
  status: HearingStatus;
  createdAt: string;
  updatedAt: string;
}

export interface HearingRow {
  id: number;
  matter_id: number;
  listed_for: string;
  court: string;
  note: string;
  status: HearingStatus;
  created_at: string;
  updated_at: string;
}

export interface HearingDraft {
  listedFor: string;
  court: string;
  note: string;
}

export interface NewHearing extends HearingDraft {
  matterId: number;
}
