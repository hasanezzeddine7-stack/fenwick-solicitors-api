import { ConflictError, NotFoundError } from '../../lib/AppError';
import { pageFrom } from '../../lib/pagination';
import type { OfficeFilter, OfficeRepository } from './office.repository';
import type { NewOffice, Office } from './office.types';

/**
 * Offices.
 *
 * The code is the office's own and unique across the firm; two offices sharing
 * one would file a matter under the wrong branch.
 */
export class OfficeService {
  constructor(private readonly repo: OfficeRepository) {}

  create(input: NewOffice): Office {
    if (this.repo.findByCode(input.code)) {
      throw new ConflictError(`office ${input.code} already exists`);
    }
    return this.repo.create(input);
  }

  list(filter: OfficeFilter, limit?: number, offset?: number): Office[] {
    return this.repo.list(pageFrom(limit, offset), filter);
  }

  getById(id: number): Office {
    const office = this.repo.findById(id);
    if (!office) throw new NotFoundError('office', id);
    return office;
  }
}
