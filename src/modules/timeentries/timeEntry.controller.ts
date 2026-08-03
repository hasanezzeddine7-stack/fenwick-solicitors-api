import type { Request, Response } from 'express';
import type { TimeEntryService } from './timeEntry.service';

export class TimeEntryController {
  constructor(private readonly service: TimeEntryService) {}

  create = (req: Request, res: Response): void => {
    res.status(201).json(this.service.create(Number(req.params.matterId), req.body));
  };

  list = (req: Request, res: Response): void => {
    const { feeEarnerId, limit, offset } = req.query as unknown as {
      feeEarnerId?: number;
      limit?: number;
      offset?: number;
    };
    res.json({ items: this.service.list(Number(req.params.matterId), { feeEarnerId }, limit, offset) });
  };

  getById = (req: Request, res: Response): void => {
    res.json(this.service.getById(Number(req.params.id)));
  };
}
