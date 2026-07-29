import { ConflictError, NotFoundError } from '../../lib/AppError';
import { pageFrom } from '../../lib/pagination';
import type { ClientFilter, ClientRepository } from './client.repository';
import type { Client, NewClient } from './client.types';

/**
 * Clients.
 *
 * The reference is the firm's own and unique; we only refuse to hold the same
 * one twice.
 */
export class ClientService {
  constructor(private readonly repo: ClientRepository) {}

  create(input: NewClient): Client {
    if (this.repo.findByClientRef(input.clientRef)) {
      throw new ConflictError(`client ${input.clientRef} already exists`);
    }
    return this.repo.create(input);
  }

  list(filter: ClientFilter, limit?: number, offset?: number): Client[] {
    return this.repo.list(pageFrom(limit, offset), filter);
  }

  getById(id: number): Client {
    const client = this.repo.findById(id);
    if (!client) throw new NotFoundError('client', id);
    return client;
  }
}
