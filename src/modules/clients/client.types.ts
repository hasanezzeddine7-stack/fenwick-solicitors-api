export interface Client {
  id: number;
  /** The firm's own client reference. */
  clientRef: string;
  name: string;
  /** The day they were taken on and cleared conflicts. */
  onboardedOn: string;
  createdAt: string;
  updatedAt: string;
}

export interface ClientRow {
  id: number;
  client_ref: string;
  name: string;
  onboarded_on: string;
  created_at: string;
  updated_at: string;
}

export interface ClientDraft {
  clientRef: string;
  name: string;
  onboardedOn: string;
}

export type NewClient = ClientDraft;
