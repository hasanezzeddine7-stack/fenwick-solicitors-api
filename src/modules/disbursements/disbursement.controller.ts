import type { Request, Response } from 'express';
import type { DisbursementService } from './disbursement.service';

export class DisbursementController {
  constructor(private readonly service: DisbursementService) {}

  create = (req: Request, res: Response): void => {
    res.status(201).json(this.service.create(Number(req.params.matterId), req.body));
  };

  list = (req: Request, res: Response): void => {
    const { limit, offset } = req.query as unknown as {
      limit?: number;
      offset?: number;
    };
    res.json({ items: this.service.list(Number(req.params.matterId), {}, limit, offset) });
  };

  getById = (req: Request, res: Response): void => {
    res.json(this.service.getById(Number(req.params.id)));
  };
}
