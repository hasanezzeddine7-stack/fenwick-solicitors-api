import type { Database } from '../../db/client';
import type { Page } from '../../lib/pagination';
import type { Hearing, HearingRow, HearingStatus, NewHearing } from './hearing.types';

export function toHearing(row: HearingRow): Hearing {
  return {
    id: row.id,
    matterId: row.matter_id,
    listedFor: row.listed_for,
    court: row.court,
    note: row.note,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

const TOUCHED = "updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')";

export interface HearingFilter {
  status?: HearingStatus;
}

export class HearingRepository {
  constructor(private readonly db: Database) {}

  create(input: NewHearing): Hearing {
    const row = this.db
      .prepare(
        `INSERT INTO hearings (matter_id, listed_for, court, note)
         VALUES (?, ?, ?, ?) RETURNING *`,
      )
      .get(input.matterId, input.listedFor, input.court, input.note) as unknown as HearingRow;
    return toHearing(row);
  }

  findById(id: number): Hearing | null {
    const row = this.db.prepare('SELECT * FROM hearings WHERE id = ?').get(id) as unknown as
      HearingRow | undefined;
    return row ? toHearing(row) : null;
  }

  list(matterId: number, page: Page, filter: HearingFilter = {}): Hearing[] {
    const clauses: string[] = [];
    const args: (string | number)[] = [];
    clauses.push('matter_id = ?');
    args.push(matterId);
    if (filter.status) {
      clauses.push('status = ?');
      args.push(filter.status);
    }
    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';

    const rows = this.db
      .prepare(`SELECT * FROM hearings ${where} ORDER BY listed_for DESC, id DESC LIMIT ? OFFSET ?`)
      .all(...args, page.limit, page.offset) as unknown as HearingRow[];
    return rows.map(toHearing);
  }

  setStatus(id: number, next: HearingStatus): Hearing | null {
    const row = this.db
      .prepare(`UPDATE hearings SET status = ?, ${TOUCHED} WHERE id = ? RETURNING *`)
      .get(next, id) as unknown as HearingRow | undefined;
    return row ? toHearing(row) : null;
  }

  count(matterId: number): number {
    const row = this.db
      .prepare('SELECT COUNT(*) AS n FROM hearings WHERE matter_id = ?')
      .get(matterId) as unknown as { n: number };
    return row.n;
  }
}
