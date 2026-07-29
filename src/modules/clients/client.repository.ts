import type { Database } from '../../db/client';
import type { Page } from '../../lib/pagination';
import type { Client, ClientRow, NewClient } from './client.types';

export function toClient(row: ClientRow): Client {
  return {
    id: row.id,
    clientRef: row.client_ref,
    name: row.name,
    onboardedOn: row.onboarded_on,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export interface ClientFilter {
  clientRef?: string;
}

export class ClientRepository {
  constructor(private readonly db: Database) {}

  create(input: NewClient): Client {
    const row = this.db
      .prepare(
        `INSERT INTO clients (client_ref, name, onboarded_on)
         VALUES (?, ?, ?) RETURNING *`,
      )
      .get(input.clientRef, input.name, input.onboardedOn) as unknown as ClientRow;
    return toClient(row);
  }

  findById(id: number): Client | null {
    const row = this.db.prepare('SELECT * FROM clients WHERE id = ?').get(id) as unknown as
      ClientRow | undefined;
    return row ? toClient(row) : null;
  }

  findByClientRef(clientRef: string): Client | null {
    const row = this.db
      .prepare('SELECT * FROM clients WHERE client_ref = ?')
      .get(clientRef) as unknown as ClientRow | undefined;
    return row ? toClient(row) : null;
  }

  list(page: Page, filter: ClientFilter = {}): Client[] {
    const clauses: string[] = [];
    const args: (string | number)[] = [];
    if (filter.clientRef !== undefined) {
      clauses.push('client_ref = ?');
      args.push(filter.clientRef);
    }
    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';

    const rows = this.db
      .prepare(`SELECT * FROM clients ${where} ORDER BY client_ref ASC LIMIT ? OFFSET ?`)
      .all(...args, page.limit, page.offset) as unknown as ClientRow[];
    return rows.map(toClient);
  }

  count(): number {
    const row = this.db.prepare('SELECT COUNT(*) AS n FROM clients').get() as unknown as { n: number };
    return row.n;
  }
}
