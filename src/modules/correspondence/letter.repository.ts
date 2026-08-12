import type { Database } from '../../db/client';
import type { Page } from '../../lib/pagination';
import type { Letter, LetterRow, NewLetter } from './letter.types';

export function toLetter(row: LetterRow): Letter {
  return {
    id: row.id,
    matterId: row.matter_id,
    sentOn: row.sent_on,
    direction: row.direction,
    summary: row.summary,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export interface LetterFilter {
  direction?: 'inbound' | 'outbound';
}

export class LetterRepository {
  constructor(private readonly db: Database) {}

  create(input: NewLetter): Letter {
    const row = this.db
      .prepare(
        `INSERT INTO correspondence (matter_id, sent_on, direction, summary)
         VALUES (?, ?, ?, ?) RETURNING *`,
      )
      .get(input.matterId, input.sentOn, input.direction, input.summary) as unknown as LetterRow;
    return toLetter(row);
  }

  findById(id: number): Letter | null {
    const row = this.db.prepare('SELECT * FROM correspondence WHERE id = ?').get(id) as unknown as
      LetterRow | undefined;
    return row ? toLetter(row) : null;
  }

  list(matterId: number, page: Page, filter: LetterFilter = {}): Letter[] {
    const clauses: string[] = [];
    const args: (string | number)[] = [];
    clauses.push('matter_id = ?');
    args.push(matterId);
    if (filter.direction !== undefined) {
      clauses.push('direction = ?');
      args.push(filter.direction);
    }
    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';

    const rows = this.db
      .prepare(`SELECT * FROM correspondence ${where} ORDER BY sent_on DESC, id DESC LIMIT ? OFFSET ?`)
      .all(...args, page.limit, page.offset) as unknown as LetterRow[];
    return rows.map(toLetter);
  }

  count(matterId: number): number {
    const row = this.db
      .prepare('SELECT COUNT(*) AS n FROM correspondence WHERE matter_id = ?')
      .get(matterId) as unknown as { n: number };
    return row.n;
  }
}
