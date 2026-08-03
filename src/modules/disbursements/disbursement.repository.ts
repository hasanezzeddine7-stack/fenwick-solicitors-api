import type { Database } from '../../db/client';
import type { Page } from '../../lib/pagination';
import type { Disbursement, DisbursementRow, NewDisbursement } from './disbursement.types';

export function toDisbursement(row: DisbursementRow): Disbursement {
  return {
    id: row.id,
    matterId: row.matter_id,
    incurredOn: row.incurred_on,
    description: row.description,
    amountPence: row.amount_pence,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

/** Nothing to narrow a list of these by yet. */
export type DisbursementFilter = Record<string, never>;

export class DisbursementRepository {
  constructor(private readonly db: Database) {}

  create(input: NewDisbursement): Disbursement {
    const row = this.db
      .prepare(
        `INSERT INTO disbursements (matter_id, incurred_on, description, amount_pence)
         VALUES (?, ?, ?, ?) RETURNING *`,
      )
      .get(
        input.matterId,
        input.incurredOn,
        input.description,
        input.amountPence,
      ) as unknown as DisbursementRow;
    return toDisbursement(row);
  }

  findById(id: number): Disbursement | null {
    const row = this.db.prepare('SELECT * FROM disbursements WHERE id = ?').get(id) as unknown as
      DisbursementRow | undefined;
    return row ? toDisbursement(row) : null;
  }

  list(matterId: number, page: Page, _filter: DisbursementFilter = {}): Disbursement[] {
    const clauses: string[] = [];
    const args: (string | number)[] = [];
    clauses.push('matter_id = ?');
    args.push(matterId);
    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';

    const rows = this.db
      .prepare(
        `SELECT * FROM disbursements ${where} ORDER BY incurred_on DESC, id DESC LIMIT ? OFFSET ?`,
      )
      .all(...args, page.limit, page.offset) as unknown as DisbursementRow[];
    return rows.map(toDisbursement);
  }

  count(matterId: number): number {
    const row = this.db
      .prepare('SELECT COUNT(*) AS n FROM disbursements WHERE matter_id = ?')
      .get(matterId) as unknown as { n: number };
    return row.n;
  }
}
