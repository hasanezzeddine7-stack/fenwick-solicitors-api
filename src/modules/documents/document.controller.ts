import type { Request, Response } from 'express';
import type { DocumentService } from './document.service';

export class DocumentController {
  constructor(private readonly service: DocumentService) {}

  create = (req: Request, res: Response): void => {
    res.status(201).json(this.service.create(Number(req.params.matterId), req.body));
  };

  list = (req: Request, res: Response): void => {
    const { kind, limit, offset } = req.query as unknown as {
      kind?: 'contract' | 'statement' | 'order' | 'correspondence' | 'other';
      limit?: number;
      offset?: number;
    };
    res.json({ items: this.service.list(Number(req.params.matterId), { kind }, limit, offset) });
  };

  getById = (req: Request, res: Response): void => {
    res.json(this.service.getById(Number(req.params.id)));
  };
}
