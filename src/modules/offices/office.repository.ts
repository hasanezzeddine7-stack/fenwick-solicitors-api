import type { Database } from '../../db/client';
import type { Page } from '../../lib/pagination';
import type { NewOffice, Office, OfficeRow } from './office.types';

export function toOffice(row: OfficeRow): Office {
  return {
    id: row.id,
    code: row.code,
    name: row.name,
    town: row.town,
    openedOn: row.opened_on,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export interface OfficeFilter {
  code?: string;
}

export class OfficeRepository {
  constructor(private readonly db: Database) {}

  create(input: NewOffice): Office {
    const row = this.db
      .prepare(
        `INSERT INTO offices (code, name, town, opened_on)
         VALUES (?, ?, ?, ?) RETURNING *`,
      )
      .get(input.code, input.name, input.town, input.openedOn) as unknown as OfficeRow;
    return toOffice(row);
  }

  findById(id: number): Office | null {
    const row = this.db.prepare('SELECT * FROM offices WHERE id = ?').get(id) as unknown as
      OfficeRow | undefined;
    return row ? toOffice(row) : null;
  }

  findByCode(code: string): Office | null {
    const row = this.db.prepare('SELECT * FROM offices WHERE code = ?').get(code) as unknown as
      OfficeRow | undefined;
    return row ? toOffice(row) : null;
  }

  list(page: Page, filter: OfficeFilter = {}): Office[] {
    const clauses: string[] = [];
    const args: (string | number)[] = [];
    if (filter.code !== undefined) {
      clauses.push('code = ?');
      args.push(filter.code);
    }
    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';

    const rows = this.db
      .prepare(`SELECT * FROM offices ${where} ORDER BY code ASC LIMIT ? OFFSET ?`)
      .all(...args, page.limit, page.offset) as unknown as OfficeRow[];
    return rows.map(toOffice);
  }

  count(): number {
    const row = this.db.prepare('SELECT COUNT(*) AS n FROM offices').get() as unknown as { n: number };
    return row.n;
  }
}
