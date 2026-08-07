export interface Document {
  id: number;
  matterId: number;
  /** The day it went on the file. */
  filedOn: string;
  /** What the document is. */
  title: string;
  /** The sort of document. */
  kind: 'contract' | 'statement' | 'order' | 'correspondence' | 'other';
  createdAt: string;
  updatedAt: string;
}

export interface DocumentRow {
  id: number;
  matter_id: number;
  filed_on: string;
  title: string;
  kind: 'contract' | 'statement' | 'order' | 'correspondence' | 'other';
  created_at: string;
  updated_at: string;
}

export interface DocumentDraft {
  filedOn: string;
  title: string;
  kind: 'contract' | 'statement' | 'order' | 'correspondence' | 'other';
}

export interface NewDocument extends DocumentDraft {
  matterId: number;
}
