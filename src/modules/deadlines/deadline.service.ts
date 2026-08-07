import { ConflictError, NotFoundError } from '../../lib/AppError';
import { pageFrom } from '../../lib/pagination';
import { MatterRepository } from '../matters/matter.repository';
import type { DeadlineFilter, DeadlineRepository } from './deadline.repository';
import type { Deadline, DeadlineStatus, NewDeadline } from './deadline.types';

/**
 * Deadlines.
 *
 * A deadline settles once, to met or missed, and does not reopen. A missed
 * limitation date is not an administrative slip to be tidied away; it stays on
 * the record, which is the whole reason it is tracked.
 */
export class DeadlineService {
  constructor(
    private readonly repo: DeadlineRepository,
    private readonly matters: MatterRepository,
  ) {}

  create(matterId: number, input: Omit<NewDeadline, 'matterId'>): Deadline {
    if (!this.matters.findById(matterId)) {
      throw new NotFoundError('matter', matterId);
    }
    return this.repo.create({ ...input, matterId });
  }

  list(matterId: number, filter: DeadlineFilter, limit?: number, offset?: number): Deadline[] {
    if (!this.matters.findById(matterId)) {
      throw new NotFoundError('matter', matterId);
    }
    return this.repo.list(matterId, pageFrom(limit, offset), filter);
  }

  getById(id: number): Deadline {
    const deadline = this.repo.findById(id);
    if (!deadline) throw new NotFoundError('deadline', id);
    return deadline;
  }

  record(id: number, next: Exclude<DeadlineStatus, 'open'>): Deadline {
    const deadline = this.getById(id);
    if (deadline.status !== 'open') {
      throw new ConflictError(`deadline ${id} is already ${deadline.status}`);
    }
    const moved = this.repo.setStatus(id, next);
    if (!moved) throw new NotFoundError('deadline', id);
    return moved;
  }
}
