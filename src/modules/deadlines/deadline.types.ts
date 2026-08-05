/** Where the deadline stands. */
export type DeadlineStatus = 'open' | 'met' | 'missed';

export const DEADLINE_STATUSES: DeadlineStatus[] = ['open', 'met', 'missed'];

export interface Deadline {
  id: number;
  matterId: number;
  /** The day it falls due. */
  dueOn: string;
  /** What has to be done by then. */
  description: string;
  status: DeadlineStatus;
  createdAt: string;
  updatedAt: string;
}

export interface DeadlineRow {
  id: number;
  matter_id: number;
  due_on: string;
  description: string;
  status: DeadlineStatus;
  created_at: string;
  updated_at: string;
}

export interface DeadlineDraft {
  dueOn: string;
  description: string;
}

export interface NewDeadline extends DeadlineDraft {
  matterId: number;
}
