import { ConflictError, NotFoundError } from '../../lib/AppError';
import { pageFrom } from '../../lib/pagination';
import { MatterRepository } from '../matters/matter.repository';
import type { UndertakingFilter, UndertakingRepository } from './undertaking.repository';
import type { NewUndertaking, Undertaking } from './undertaking.types';

/**
 * Undertakings.
 *
 * An undertaking is discharged once and stays discharged. It cannot un-discharge,
 * because the promise was relied on the moment it was given, and a false record
 * of it being kept is worse than no record at all.
 */
export class UndertakingService {
  constructor(
    private readonly repo: UndertakingRepository,
    private readonly matters: MatterRepository,
  ) {}

  create(matterId: number, input: Omit<NewUndertaking, 'matterId'>): Undertaking {
    if (!this.matters.findById(matterId)) {
      throw new NotFoundError('matter', matterId);
    }
    return this.repo.create({ ...input, matterId });
  }

  list(matterId: number, filter: UndertakingFilter, limit?: number, offset?: number): Undertaking[] {
    if (!this.matters.findById(matterId)) {
      throw new NotFoundError('matter', matterId);
    }
    return this.repo.list(matterId, pageFrom(limit, offset), filter);
  }

  getById(id: number): Undertaking {
    const undertaking = this.repo.findById(id);
    if (!undertaking) throw new NotFoundError('undertaking', id);
    return undertaking;
  }

  discharge(id: number): Undertaking {
    const undertaking = this.getById(id);
    if (undertaking.status !== 'outstanding') {
      throw new ConflictError(`undertaking ${id} is already discharged`);
    }
    const moved = this.repo.setStatus(id, 'discharged');
    if (!moved) throw new NotFoundError('undertaking', id);
    return moved;
  }
}
