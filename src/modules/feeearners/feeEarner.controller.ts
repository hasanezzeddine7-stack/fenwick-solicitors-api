import type { Request, Response } from 'express';
import type { FeeEarnerService } from './feeEarner.service';

export class FeeEarnerController {
  constructor(private readonly service: FeeEarnerService) {}

  create = (req: Request, res: Response): void => {
    res.status(201).json(this.service.create(Number(req.params.officeId), req.body));
  };

  list = (req: Request, res: Response): void => {
    const { sraNumber, limit, offset } = req.query as unknown as {
      sraNumber?: string;
      limit?: number;
      offset?: number;
    };
    res.json({ items: this.service.list(Number(req.params.officeId), { sraNumber }, limit, offset) });
  };

  getById = (req: Request, res: Response): void => {
    res.json(this.service.getById(Number(req.params.id)));
  };

  update = (req: Request, res: Response): void => {
    res.json(this.service.update(Number(req.params.id), req.body));
  };
}
