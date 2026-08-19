import type { Database } from '../../db/client';
import type { Page } from '../../lib/pagination';
import type {
  NewUndertaking,
  Undertaking,
  UndertakingRow,
  UndertakingStatus,
} from './undertaking.types';

export function toUndertaking(row: UndertakingRow): Undertaking {
  return {
    id: row.id,
    matterId: row.matter_id,
    givenOn: row.given_on,
    wording: row.wording,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

const TOUCHED = "updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')";

export interface UndertakingFilter {
  status?: UndertakingStatus;
}

export class UndertakingRepository {
  constructor(private readonly db: Database) {}

  create(input: NewUndertaking): Undertaking {
    const row = this.db
      .prepare(
        `INSERT INTO undertakings (matter_id, given_on, wording)
         VALUES (?, ?, ?) RETURNING *`,
      )
      .get(input.matterId, input.givenOn, input.wording) as unknown as UndertakingRow;
    return toUndertaking(row);
  }

  findById(id: number): Undertaking | null {
    const row = this.db.prepare('SELECT * FROM undertakings WHERE id = ?').get(id) as unknown as
      UndertakingRow | undefined;
    return row ? toUndertaking(row) : null;
  }

  list(matterId: number, page: Page, filter: UndertakingFilter = {}): Undertaking[] {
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
      .prepare(`SELECT * FROM undertakings ${where} ORDER BY given_on DESC, id DESC LIMIT ? OFFSET ?`)
      .all(...args, page.limit, page.offset) as unknown as UndertakingRow[];
    return rows.map(toUndertaking);
  }

  setStatus(id: number, next: UndertakingStatus): Undertaking | null {
    const row = this.db
      .prepare(`UPDATE undertakings SET status = ?, ${TOUCHED} WHERE id = ? RETURNING *`)
      .get(next, id) as unknown as UndertakingRow | undefined;
    return row ? toUndertaking(row) : null;
  }

  count(matterId: number): number {
    const row = this.db
      .prepare('SELECT COUNT(*) AS n FROM undertakings WHERE matter_id = ?')
      .get(matterId) as unknown as { n: number };
    return row.n;
  }
}
