import type { Request, Response } from 'express';
import type { HearingService } from './hearing.service';
import type { HearingStatus } from './hearing.types';

export class HearingController {
  constructor(private readonly service: HearingService) {}

  create = (req: Request, res: Response): void => {
    res.status(201).json(this.service.create(Number(req.params.matterId), req.body));
  };

  list = (req: Request, res: Response): void => {
    const { status, limit, offset } = req.query as unknown as {
      status?: HearingStatus;
      limit?: number;
      offset?: number;
    };
    res.json({ items: this.service.list(Number(req.params.matterId), { status }, limit, offset) });
  };

  getById = (req: Request, res: Response): void => {
    res.json(this.service.getById(Number(req.params.id)));
  };

  record = (req: Request, res: Response): void => {
    const { status } = req.body as { status: Exclude<HearingStatus, 'listed'> };
    res.json(this.service.record(Number(req.params.id), status));
  };
}
