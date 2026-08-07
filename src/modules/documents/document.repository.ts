import type { Database } from '../../db/client';
import type { Page } from '../../lib/pagination';
import type { Document, DocumentRow, NewDocument } from './document.types';

export function toDocument(row: DocumentRow): Document {
  return {
    id: row.id,
    matterId: row.matter_id,
    filedOn: row.filed_on,
    title: row.title,
    kind: row.kind,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export interface DocumentFilter {
  kind?: 'contract' | 'statement' | 'order' | 'correspondence' | 'other';
}

export class DocumentRepository {
  constructor(private readonly db: Database) {}

  create(input: NewDocument): Document {
    const row = this.db
      .prepare(
        `INSERT INTO documents (matter_id, filed_on, title, kind)
         VALUES (?, ?, ?, ?) RETURNING *`,
      )
      .get(input.matterId, input.filedOn, input.title, input.kind) as unknown as DocumentRow;
    return toDocument(row);
  }

  findById(id: number): Document | null {
    const row = this.db.prepare('SELECT * FROM documents WHERE id = ?').get(id) as unknown as
      DocumentRow | undefined;
    return row ? toDocument(row) : null;
  }

  list(matterId: number, page: Page, filter: DocumentFilter = {}): Document[] {
    const clauses: string[] = [];
    const args: (string | number)[] = [];
    clauses.push('matter_id = ?');
    args.push(matterId);
    if (filter.kind !== undefined) {
      clauses.push('kind = ?');
      args.push(filter.kind);
    }
    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';

    const rows = this.db
      .prepare(`SELECT * FROM documents ${where} ORDER BY filed_on DESC, id DESC LIMIT ? OFFSET ?`)
      .all(...args, page.limit, page.offset) as unknown as DocumentRow[];
    return rows.map(toDocument);
  }

  count(matterId: number): number {
    const row = this.db
      .prepare('SELECT COUNT(*) AS n FROM documents WHERE matter_id = ?')
      .get(matterId) as unknown as { n: number };
    return row.n;
  }
}
