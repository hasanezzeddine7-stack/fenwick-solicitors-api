import { NotFoundError } from '../../lib/AppError';
import { pageFrom } from '../../lib/pagination';
import { MatterRepository } from '../matters/matter.repository';
import type { DocumentFilter, DocumentRepository } from './document.repository';
import type { Document, NewDocument } from './document.types';

/**
 * Documents.
 *
 * A plain dated index entry for the file. Nothing overwrites an earlier one.
 */
export class DocumentService {
  constructor(
    private readonly repo: DocumentRepository,
    private readonly matters: MatterRepository,
  ) {}

  create(matterId: number, input: Omit<NewDocument, 'matterId'>): Document {
    if (!this.matters.findById(matterId)) {
      throw new NotFoundError('matter', matterId);
    }
    return this.repo.create({ ...input, matterId });
  }

  list(matterId: number, filter: DocumentFilter, limit?: number, offset?: number): Document[] {
    if (!this.matters.findById(matterId)) {
      throw new NotFoundError('matter', matterId);
    }
    return this.repo.list(matterId, pageFrom(limit, offset), filter);
  }

  getById(id: number): Document {
    const document = this.repo.findById(id);
    if (!document) throw new NotFoundError('document', id);
    return document;
  }
}
