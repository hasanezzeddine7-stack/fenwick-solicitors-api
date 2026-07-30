/** Whether the matter is still running. */
export type MatterStatus = 'open' | 'closed';

export const MATTER_STATUSES: MatterStatus[] = ['open', 'closed'];

export interface Matter {
  id: number;
  clientId: number;
  /** The matter's file reference. */
  reference: string;
  /** The area of law. */
  area: 'conveyancing' | 'litigation' | 'probate' | 'family' | 'commercial';
  /** The day the matter was opened. */
  openedOn: string;
  status: MatterStatus;
  createdAt: string;
  updatedAt: string;
}

export interface MatterRow {
  id: number;
  client_id: number;
  reference: string;
  area: 'conveyancing' | 'litigation' | 'probate' | 'family' | 'commercial';
  opened_on: string;
  status: MatterStatus;
  created_at: string;
  updated_at: string;
}

export interface MatterDraft {
  reference: string;
  area: 'conveyancing' | 'litigation' | 'probate' | 'family' | 'commercial';
  openedOn: string;
}

export interface NewMatter extends MatterDraft {
  clientId: number;
}
