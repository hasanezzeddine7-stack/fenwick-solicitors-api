import type { Database } from '../../db/client';
import type { Page } from '../../lib/pagination';
import type { Matter, MatterRow, MatterStatus, NewMatter } from './matter.types';

export function toMatter(row: MatterRow): Matter {
  return {
    id: row.id,
    clientId: row.client_id,
    reference: row.reference,
    area: row.area,
    openedOn: row.opened_on,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

const TOUCHED = "updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')";

export interface MatterFilter {
  status?: MatterStatus;
  reference?: string;
  area?: 'conveyancing' | 'litigation' | 'probate' | 'family' | 'commercial';
}

export class MatterRepository {
  constructor(private readonly db: Database) {}

  create(input: NewMatter): Matter {
    const row = this.db
      .prepare(
        `INSERT INTO matters (client_id, reference, area, opened_on)
         VALUES (?, ?, ?, ?) RETURNING *`,
      )
      .get(input.clientId, input.reference, input.area, input.openedOn) as unknown as MatterRow;
    return toMatter(row);
  }

  findById(id: number): Matter | null {
    const row = this.db.prepare('SELECT * FROM matters WHERE id = ?').get(id) as unknown as
      MatterRow | undefined;
    return row ? toMatter(row) : null;
  }

  findByReference(reference: string): Matter | null {
    const row = this.db
      .prepare('SELECT * FROM matters WHERE reference = ?')
      .get(reference) as unknown as MatterRow | undefined;
    return row ? toMatter(row) : null;
  }

  list(clientId: number, page: Page, filter: MatterFilter = {}): Matter[] {
    const clauses: string[] = [];
    const args: (string | number)[] = [];
    clauses.push('client_id = ?');
    args.push(clientId);
    if (filter.status) {
      clauses.push('status = ?');
      args.push(filter.status);
    }
    if (filter.reference !== undefined) {
      clauses.push('reference = ?');
      args.push(filter.reference);
    }
    if (filter.area !== undefined) {
      clauses.push('area = ?');
      args.push(filter.area);
    }
    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';

    const rows = this.db
      .prepare(`SELECT * FROM matters ${where} ORDER BY opened_on DESC, id DESC LIMIT ? OFFSET ?`)
      .all(...args, page.limit, page.offset) as unknown as MatterRow[];
    return rows.map(toMatter);
  }

  setStatus(id: number, next: MatterStatus): Matter | null {
    const row = this.db
      .prepare(`UPDATE matters SET status = ?, ${TOUCHED} WHERE id = ? RETURNING *`)
      .get(next, id) as unknown as MatterRow | undefined;
    return row ? toMatter(row) : null;
  }

  count(clientId: number): number {
    const row = this.db
      .prepare('SELECT COUNT(*) AS n FROM matters WHERE client_id = ?')
      .get(clientId) as unknown as { n: number };
    return row.n;
  }
}
