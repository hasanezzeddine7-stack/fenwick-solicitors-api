import { ConflictError, NotFoundError } from '../../lib/AppError';
import { pageFrom } from '../../lib/pagination';
import { ClientRepository } from '../clients/client.repository';
import type { MatterFilter, MatterRepository } from './matter.repository';
import type { Matter, NewMatter } from './matter.types';

/**
 * Matters.
 *
 * A matter opens against a client and a reference unique across the firm, runs
 * while time and disbursements go on it, and is closed once - closing is where
 * the bill is drawn from, so it does not reopen. Nothing may be added to a closed
 * matter; that rule is enforced in the modules that add things.
 */
export class MatterService {
  constructor(
    private readonly repo: MatterRepository,
    private readonly clients: ClientRepository,
  ) {}

  create(clientId: number, input: Omit<NewMatter, 'clientId'>): Matter {
    if (!this.clients.findById(clientId)) {
      throw new NotFoundError('client', clientId);
    }
    if (this.repo.findByReference(input.reference)) {
      throw new ConflictError(`matter ${input.reference} already exists`);
    }
    return this.repo.create({ ...input, clientId });
  }

  list(clientId: number, filter: MatterFilter, limit?: number, offset?: number): Matter[] {
    if (!this.clients.findById(clientId)) {
      throw new NotFoundError('client', clientId);
    }
    return this.repo.list(clientId, pageFrom(limit, offset), filter);
  }

  getById(id: number): Matter {
    const matter = this.repo.findById(id);
    if (!matter) throw new NotFoundError('matter', id);
    return matter;
  }

  close(id: number): Matter {
    const matter = this.getById(id);
    if (matter.status === 'closed') {
      throw new ConflictError(`matter ${id} is already closed`);
    }
    const moved = this.repo.setStatus(id, 'closed');
    if (!moved) throw new NotFoundError('matter', id);
    return moved;
  }
}
