import type { Database } from '../../db/client';
import type { Page } from '../../lib/pagination';
import type { Bill, BillRow, NewBill } from './bill.types';

export function toBill(row: BillRow): Bill {
  return {
    id: row.id,
    matterId: row.matter_id,
    number: row.number,
    raisedOn: row.raised_on,
    profitCostsPence: row.profit_costs_pence,
    vatPence: row.vat_pence,
    disbursementsPence: row.disbursements_pence,
    totalPence: row.total_pence,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export interface BillFilter {
  matterId?: number;
  number?: string;
}

export class BillRepository {
  constructor(private readonly db: Database) {}

  create(input: NewBill): Bill {
    const row = this.db
      .prepare(
        `INSERT INTO bills (matter_id, number, raised_on, profit_costs_pence, vat_pence, disbursements_pence, total_pence)
         VALUES (?, ?, ?, ?, ?, ?, ?) RETURNING *`,
      )
      .get(
        input.matterId,
        input.number,
        input.raisedOn,
        input.profitCostsPence,
        input.vatPence,
        input.disbursementsPence,
        input.totalPence,
      ) as unknown as BillRow;
    return toBill(row);
  }

  findById(id: number): Bill | null {
    const row = this.db.prepare('SELECT * FROM bills WHERE id = ?').get(id) as unknown as
      BillRow | undefined;
    return row ? toBill(row) : null;
  }

  findByNumber(number: string): Bill | null {
    const row = this.db.prepare('SELECT * FROM bills WHERE number = ?').get(number) as unknown as
      BillRow | undefined;
    return row ? toBill(row) : null;
  }

  list(page: Page, filter: BillFilter = {}): Bill[] {
    const clauses: string[] = [];
    const args: (string | number)[] = [];
    if (filter.matterId !== undefined) {
      clauses.push('matter_id = ?');
      args.push(filter.matterId);
    }
    if (filter.number !== undefined) {
      clauses.push('number = ?');
      args.push(filter.number);
    }
    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';

    const rows = this.db
      .prepare(`SELECT * FROM bills ${where} ORDER BY raised_on DESC, id DESC LIMIT ? OFFSET ?`)
      .all(...args, page.limit, page.offset) as unknown as BillRow[];
    return rows.map(toBill);
  }

  count(): number {
    const row = this.db.prepare('SELECT COUNT(*) AS n FROM bills').get() as unknown as { n: number };
    return row.n;
  }

  /** The bill raised against one matter, if there is one. */
  findByMatterId(matterId: number): Bill | null {
    const row = this.db.prepare('SELECT * FROM bills WHERE matter_id = ?').get(matterId) as unknown as
      BillRow | undefined;
    return row ? toBill(row) : null;
  }
}
