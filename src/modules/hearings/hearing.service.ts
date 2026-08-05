import { ConflictError, NotFoundError } from '../../lib/AppError';
import { pageFrom } from '../../lib/pagination';
import { MatterRepository } from '../matters/matter.repository';
import type { HearingFilter, HearingRepository } from './hearing.repository';
import type { Hearing, HearingStatus, NewHearing } from './hearing.types';

/**
 * Hearings.
 *
 * An outcome is recorded once against a listed hearing and then stands - an
 * attended hearing is not quietly turned into a vacated one, because the diary
 * and the client have both been told.
 */
export class HearingService {
  constructor(
    private readonly repo: HearingRepository,
    private readonly matters: MatterRepository,
  ) {}

  create(matterId: number, input: Omit<NewHearing, 'matterId'>): Hearing {
    if (!this.matters.findById(matterId)) {
      throw new NotFoundError('matter', matterId);
    }
    return this.repo.create({ ...input, matterId });
  }

  list(matterId: number, filter: HearingFilter, limit?: number, offset?: number): Hearing[] {
    if (!this.matters.findById(matterId)) {
      throw new NotFoundError('matter', matterId);
    }
    return this.repo.list(matterId, pageFrom(limit, offset), filter);
  }

  getById(id: number): Hearing {
    const hearing = this.repo.findById(id);
    if (!hearing) throw new NotFoundError('hearing', id);
    return hearing;
  }

  record(id: number, next: Exclude<HearingStatus, 'listed'>): Hearing {
    const hearing = this.getById(id);
    if (hearing.status !== 'listed') {
      throw new ConflictError(`hearing ${id} is already ${hearing.status}`);
    }
    const moved = this.repo.setStatus(id, next);
    if (!moved) throw new NotFoundError('hearing', id);
    return moved;
  }
}
