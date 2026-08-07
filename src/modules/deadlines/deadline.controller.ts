import type { Request, Response } from 'express';
import type { DeadlineService } from './deadline.service';
import type { DeadlineStatus } from './deadline.types';

export class DeadlineController {
  constructor(private readonly service: DeadlineService) {}

  create = (req: Request, res: Response): void => {
    res.status(201).json(this.service.create(Number(req.params.matterId), req.body));
  };

  list = (req: Request, res: Response): void => {
    const { status, limit, offset } = req.query as unknown as {
      status?: DeadlineStatus;
      limit?: number;
      offset?: number;
    };
    res.json({ items: this.service.list(Number(req.params.matterId), { status }, limit, offset) });
  };

  getById = (req: Request, res: Response): void => {
    res.json(this.service.getById(Number(req.params.id)));
  };

  record = (req: Request, res: Response): void => {
    const { status } = req.body as { status: Exclude<DeadlineStatus, 'open'> };
    res.json(this.service.record(Number(req.params.id), status));
  };
}
