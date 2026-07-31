import type { Database } from '../../db/client';
import type { Page } from '../../lib/pagination';
import type { NewTimeEntry, TimeEntry, TimeEntryRow } from './timeEntry.types';

export function toTimeEntry(row: TimeEntryRow): TimeEntry {
  return {
    id: row.id,
    matterId: row.matter_id,
    feeEarnerId: row.fee_earner_id,
    workedOn: row.worked_on,
    units: row.units,
    narrative: row.narrative,
    amountPence: row.amount_pence,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export interface TimeEntryFilter {
  feeEarnerId?: number;
}

export class TimeEntryRepository {
  constructor(private readonly db: Database) {}

  create(input: NewTimeEntry): TimeEntry {
    const row = this.db
      .prepare(
        `INSERT INTO time_entries (matter_id, fee_earner_id, worked_on, units, narrative, amount_pence)
         VALUES (?, ?, ?, ?, ?, ?) RETURNING *`,
      )
      .get(
        input.matterId,
        input.feeEarnerId,
        input.workedOn,
        input.units,
        input.narrative,
        input.amountPence,
      ) as unknown as TimeEntryRow;
    return toTimeEntry(row);
  }

  findById(id: number): TimeEntry | null {
    const row = this.db.prepare('SELECT * FROM time_entries WHERE id = ?').get(id) as unknown as
      TimeEntryRow | undefined;
    return row ? toTimeEntry(row) : null;
  }

  list(matterId: number, page: Page, filter: TimeEntryFilter = {}): TimeEntry[] {
    const clauses: string[] = [];
    const args: (string | number)[] = [];
    clauses.push('matter_id = ?');
    args.push(matterId);
    if (filter.feeEarnerId !== undefined) {
      clauses.push('fee_earner_id = ?');
      args.push(filter.feeEarnerId);
    }
    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';

    const rows = this.db
      .prepare(`SELECT * FROM time_entries ${where} ORDER BY worked_on DESC, id DESC LIMIT ? OFFSET ?`)
      .all(...args, page.limit, page.offset) as unknown as TimeEntryRow[];
    return rows.map(toTimeEntry);
  }

  count(matterId: number): number {
    const row = this.db
      .prepare('SELECT COUNT(*) AS n FROM time_entries WHERE matter_id = ?')
      .get(matterId) as unknown as { n: number };
    return row.n;
  }
}
