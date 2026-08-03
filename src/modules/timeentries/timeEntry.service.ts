import { ConflictError, NotFoundError } from '../../lib/AppError';
import { pageFrom } from '../../lib/pagination';
import { FeeEarnerRepository } from '../feeearners/feeEarner.repository';
import { MatterRepository } from '../matters/matter.repository';
import type { TimeEntryFilter, TimeEntryRepository } from './timeEntry.repository';
import type { TimeEntry, TimeEntryDraft } from './timeEntry.types';

/**
 * Time entries.
 *
 * A unit is a tenth of an hour, so the charge is the fee earner's hourly rate
 * times the units over ten, rounded to the penny. Time can only go on an open
 * matter - a closed one has been billed - and the amount is stored, so the bill
 * adds up the same figures however the rate card moves afterwards.
 */
export class TimeEntryService {
  constructor(
    private readonly repo: TimeEntryRepository,
    private readonly matters: MatterRepository,
    private readonly feeEarners: FeeEarnerRepository,
  ) {}

  create(matterId: number, input: TimeEntryDraft): TimeEntry {
    const matter = this.matters.findById(matterId);
    if (!matter) throw new NotFoundError('matter', matterId);
    if (matter.status === 'closed') {
      throw new ConflictError(`matter ${matterId} is closed; no more time goes on it`);
    }
    const feeEarner = this.feeEarners.findById(input.feeEarnerId);
    if (!feeEarner) throw new NotFoundError('fee earner', input.feeEarnerId);

    const amountPence = Math.round((feeEarner.hourlyRatePence * input.units) / 10);
    return this.repo.create({ ...input, matterId, amountPence });
  }

  list(matterId: number, filter: TimeEntryFilter, limit?: number, offset?: number): TimeEntry[] {
    if (!this.matters.findById(matterId)) {
      throw new NotFoundError('matter', matterId);
    }
    return this.repo.list(matterId, pageFrom(limit, offset), filter);
  }

  getById(id: number): TimeEntry {
    const entry = this.repo.findById(id);
    if (!entry) throw new NotFoundError('time entry', id);
    return entry;
  }
}
