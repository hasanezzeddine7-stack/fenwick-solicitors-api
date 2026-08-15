import { NotFoundError } from '../../lib/AppError';
import { pageFrom } from '../../lib/pagination';
import { MatterRepository } from '../matters/matter.repository';
import type { LetterFilter, LetterRepository } from './letter.repository';
import type { Letter, NewLetter } from './letter.types';

/**
 * Correspondence.
 *
 * A dated record of what came in and what went out on a matter. Nothing
 * overwrites an earlier entry.
 */
export class LetterService {
  constructor(
    private readonly repo: LetterRepository,
    private readonly matters: MatterRepository,
  ) {}

  create(matterId: number, input: Omit<NewLetter, 'matterId'>): Letter {
    if (!this.matters.findById(matterId)) {
      throw new NotFoundError('matter', matterId);
    }
    return this.repo.create({ ...input, matterId });
  }

  list(matterId: number, filter: LetterFilter, limit?: number, offset?: number): Letter[] {
    if (!this.matters.findById(matterId)) {
      throw new NotFoundError('matter', matterId);
    }
    return this.repo.list(matterId, pageFrom(limit, offset), filter);
  }

  getById(id: number): Letter {
    const letter = this.repo.findById(id);
    if (!letter) throw new NotFoundError('letter', id);
    return letter;
  }
}
