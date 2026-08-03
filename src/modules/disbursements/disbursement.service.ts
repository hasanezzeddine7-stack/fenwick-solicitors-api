import { ConflictError, NotFoundError } from '../../lib/AppError';
import { pageFrom } from '../../lib/pagination';
import { MatterRepository } from '../matters/matter.repository';
import type { DisbursementFilter, DisbursementRepository } from './disbursement.repository';
import type { Disbursement, NewDisbursement } from './disbursement.types';

/**
 * Disbursements.
 *
 * A disbursement goes on an open matter and is passed on at cost - the amount is
 * what the third party charged, and nothing marks it up. A closed matter takes
 * no more, because its bill has been drawn.
 */
export class DisbursementService {
  constructor(
    private readonly repo: DisbursementRepository,
    private readonly matters: MatterRepository,
  ) {}

  create(matterId: number, input: Omit<NewDisbursement, 'matterId'>): Disbursement {
    const matter = this.matters.findById(matterId);
    if (!matter) throw new NotFoundError('matter', matterId);
    if (matter.status === 'closed') {
      throw new ConflictError(`matter ${matterId} is closed; no more disbursements go on it`);
    }
    return this.repo.create({ ...input, matterId });
  }

  list(matterId: number, filter: DisbursementFilter, limit?: number, offset?: number): Disbursement[] {
    if (!this.matters.findById(matterId)) {
      throw new NotFoundError('matter', matterId);
    }
    return this.repo.list(matterId, pageFrom(limit, offset), filter);
  }

  getById(id: number): Disbursement {
    const disbursement = this.repo.findById(id);
    if (!disbursement) throw new NotFoundError('disbursement', id);
    return disbursement;
  }
}
