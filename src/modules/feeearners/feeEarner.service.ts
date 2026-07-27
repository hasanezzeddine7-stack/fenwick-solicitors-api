import { ConflictError, NotFoundError } from '../../lib/AppError';
import { pageFrom } from '../../lib/pagination';
import { OfficeRepository } from '../offices/office.repository';
import type { FeeEarnerFilter, FeeEarnerRepository } from './feeEarner.repository';
import type { FeeEarner, FeeEarnerPatch, NewFeeEarner } from './feeEarner.types';

/**
 * Fee earners.
 *
 * The SRA number is unique across the firm because it is the regulator's - one
 * registration to one person, and time can only be recorded against a real one.
 */
export class FeeEarnerService {
  constructor(
    private readonly repo: FeeEarnerRepository,
    private readonly offices: OfficeRepository,
  ) {}

  create(officeId: number, input: Omit<NewFeeEarner, 'officeId'>): FeeEarner {
    if (!this.offices.findById(officeId)) {
      throw new NotFoundError('office', officeId);
    }
    if (this.repo.findBySraNumber(input.sraNumber)) {
      throw new ConflictError(`SRA number ${input.sraNumber} is already on the system`);
    }
    return this.repo.create({ ...input, officeId });
  }

  list(officeId: number, filter: FeeEarnerFilter, limit?: number, offset?: number): FeeEarner[] {
    if (!this.offices.findById(officeId)) {
      throw new NotFoundError('office', officeId);
    }
    return this.repo.list(officeId, pageFrom(limit, offset), filter);
  }

  getById(id: number): FeeEarner {
    const feeEarner = this.repo.findById(id);
    if (!feeEarner) throw new NotFoundError('fee earner', id);
    return feeEarner;
  }

  update(id: number, patch: FeeEarnerPatch): FeeEarner {
    this.getById(id);
    const updated = this.repo.update(id, patch);
    if (!updated) throw new NotFoundError('fee earner', id);
    return updated;
  }
}
