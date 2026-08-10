export interface Letter {
  id: number;
  matterId: number;
  /** The day it was sent or received. */
  sentOn: string;
  /** Whether it came in or went out. */
  direction: 'inbound' | 'outbound';
  /** What it said, in short. */
  summary: string;
  createdAt: string;
  updatedAt: string;
}

export interface LetterRow {
  id: number;
  matter_id: number;
  sent_on: string;
  direction: 'inbound' | 'outbound';
  summary: string;
  created_at: string;
  updated_at: string;
}

export interface LetterDraft {
  sentOn: string;
  direction: 'inbound' | 'outbound';
  summary: string;
}

export interface NewLetter extends LetterDraft {
  matterId: number;
}
