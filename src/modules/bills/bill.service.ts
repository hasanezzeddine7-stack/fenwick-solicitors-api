import { ConflictError, NotFoundError } from '../../lib/AppError';
import { pageFrom } from '../../lib/pagination';
import { bpsOf } from '../../lib/money';
import { DisbursementRepository } from '../disbursements/disbursement.repository';
import { MatterRepository } from '../matters/matter.repository';
import { TimeEntryRepository } from '../timeentries/timeEntry.repository';
import type { BillFilter, BillRepository } from './bill.repository';
import type { Bill, BillDraft } from './bill.types';

/** VAT at the standard rate, in basis points. */
const VAT_BASIS_POINTS = 2000;

/** No matter has more entries than this. */
const EVERYTHING = { limit: 1000, offset: 0 };

/**
 * Bills.
 *
 * The profit costs are the time recorded, totalled; VAT is taken on that and
 * nothing else; the disbursements are added at cost with no VAT from us, because
 * they were incurred outside the firm and the client is only being handed the
 * receipt. All three figures are read once, when the bill is raised, and stored.
 */
export class BillService {
  constructor(
    private readonly repo: BillRepository,
    private readonly matters: MatterRepository,
    private readonly timeEntries: TimeEntryRepository,
    private readonly disbursements: DisbursementRepository,
  ) {}

  create(input: BillDraft): Bill {
    if (!this.matters.findById(input.matterId)) {
      throw new NotFoundError('matter', input.matterId);
    }
    if (this.repo.findByMatterId(input.matterId)) {
      throw new ConflictError(`matter ${input.matterId} has already been billed`);
    }
    if (this.repo.findByNumber(input.number)) {
      throw new ConflictError(`bill ${input.number} already exists`);
    }

    const profitCostsPence = this.timeEntries
      .list(input.matterId, EVERYTHING, {})
      .reduce((total, entry) => total + entry.amountPence, 0);
    const disbursementsPence = this.disbursements
      .list(input.matterId, EVERYTHING, {})
      .reduce((total, d) => total + d.amountPence, 0);
    const vatPence = bpsOf(profitCostsPence, VAT_BASIS_POINTS);

    return this.repo.create({
      ...input,
      profitCostsPence,
      vatPence,
      disbursementsPence,
      totalPence: profitCostsPence + vatPence + disbursementsPence,
    });
  }

  list(filter: BillFilter, limit?: number, offset?: number): Bill[] {
    return this.repo.list(pageFrom(limit, offset), filter);
  }

  getById(id: number): Bill {
    const bill = this.repo.findById(id);
    if (!bill) throw new NotFoundError('bill', id);
    return bill;
  }
}
