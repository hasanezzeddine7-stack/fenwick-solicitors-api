import type { Database } from '../../db/client';
import type { Page } from '../../lib/pagination';
import type { FeeEarner, FeeEarnerPatch, FeeEarnerRow, NewFeeEarner } from './feeEarner.types';

export function toFeeEarner(row: FeeEarnerRow): FeeEarner {
  return {
    id: row.id,
    officeId: row.office_id,
    sraNumber: row.sra_number,
    name: row.name,
    grade: row.grade,
    hourlyRatePence: row.hourly_rate_pence,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

const TOUCHED = "updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')";

export interface FeeEarnerFilter {
  sraNumber?: string;
}

export class FeeEarnerRepository {
  constructor(private readonly db: Database) {}

  create(input: NewFeeEarner): FeeEarner {
    const row = this.db
      .prepare(
        `INSERT INTO fee_earners (office_id, sra_number, name, grade, hourly_rate_pence)
         VALUES (?, ?, ?, ?, ?) RETURNING *`,
      )
      .get(
        input.officeId,
        input.sraNumber,
        input.name,
        input.grade,
        input.hourlyRatePence,
      ) as unknown as FeeEarnerRow;
    return toFeeEarner(row);
  }

  findById(id: number): FeeEarner | null {
    const row = this.db.prepare('SELECT * FROM fee_earners WHERE id = ?').get(id) as unknown as
      FeeEarnerRow | undefined;
    return row ? toFeeEarner(row) : null;
  }

  findBySraNumber(sraNumber: string): FeeEarner | null {
    const row = this.db
      .prepare('SELECT * FROM fee_earners WHERE sra_number = ?')
      .get(sraNumber) as unknown as FeeEarnerRow | undefined;
    return row ? toFeeEarner(row) : null;
  }

  list(officeId: number, page: Page, filter: FeeEarnerFilter = {}): FeeEarner[] {
    const clauses: string[] = [];
    const args: (string | number)[] = [];
    clauses.push('office_id = ?');
    args.push(officeId);
    if (filter.sraNumber !== undefined) {
      clauses.push('sra_number = ?');
      args.push(filter.sraNumber);
    }
    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';

    const rows = this.db
      .prepare(`SELECT * FROM fee_earners ${where} ORDER BY sra_number ASC LIMIT ? OFFSET ?`)
      .all(...args, page.limit, page.offset) as unknown as FeeEarnerRow[];
    return rows.map(toFeeEarner);
  }

  update(id: number, patch: FeeEarnerPatch): FeeEarner | null {
    const current = this.findById(id);
    if (!current) return null;

    const row = this.db
      .prepare(
        `UPDATE fee_earners SET grade = ?, hourly_rate_pence = ?, ${TOUCHED} WHERE id = ? RETURNING *`,
      )
      .get(
        patch.grade ?? current.grade,
        patch.hourlyRatePence ?? current.hourlyRatePence,
        id,
      ) as unknown as FeeEarnerRow;
    return toFeeEarner(row);
  }

  count(officeId: number): number {
    const row = this.db
      .prepare('SELECT COUNT(*) AS n FROM fee_earners WHERE office_id = ?')
      .get(officeId) as unknown as { n: number };
    return row.n;
  }
}
