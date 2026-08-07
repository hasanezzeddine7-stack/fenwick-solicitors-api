import type { Database } from '../../db/client';
import type { Page } from '../../lib/pagination';
import type { Deadline, DeadlineRow, DeadlineStatus, NewDeadline } from './deadline.types';

export function toDeadline(row: DeadlineRow): Deadline {
  return {
    id: row.id,
    matterId: row.matter_id,
    dueOn: row.due_on,
    description: row.description,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

const TOUCHED = "updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')";

export interface DeadlineFilter {
  status?: DeadlineStatus;
}

export class DeadlineRepository {
  constructor(private readonly db: Database) {}

  create(input: NewDeadline): Deadline {
    const row = this.db
      .prepare(
        `INSERT INTO deadlines (matter_id, due_on, description)
         VALUES (?, ?, ?) RETURNING *`,
      )
      .get(input.matterId, input.dueOn, input.description) as unknown as DeadlineRow;
    return toDeadline(row);
  }

  findById(id: number): Deadline | null {
    const row = this.db.prepare('SELECT * FROM deadlines WHERE id = ?').get(id) as unknown as
      DeadlineRow | undefined;
    return row ? toDeadline(row) : null;
  }

  list(matterId: number, page: Page, filter: DeadlineFilter = {}): Deadline[] {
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
      .prepare(`SELECT * FROM deadlines ${where} ORDER BY due_on ASC, id ASC LIMIT ? OFFSET ?`)
      .all(...args, page.limit, page.offset) as unknown as DeadlineRow[];
    return rows.map(toDeadline);
  }

  setStatus(id: number, next: DeadlineStatus): Deadline | null {
    const row = this.db
      .prepare(`UPDATE deadlines SET status = ?, ${TOUCHED} WHERE id = ? RETURNING *`)
      .get(next, id) as unknown as DeadlineRow | undefined;
    return row ? toDeadline(row) : null;
  }

  count(matterId: number): number {
    const row = this.db
      .prepare('SELECT COUNT(*) AS n FROM deadlines WHERE matter_id = ?')
      .get(matterId) as unknown as { n: number };
    return row.n;
  }
}
