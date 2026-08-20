import type { Request, Response } from 'express';
import type { UndertakingService } from './undertaking.service';
import type { UndertakingStatus } from './undertaking.types';

export class UndertakingController {
  constructor(private readonly service: UndertakingService) {}

  create = (req: Request, res: Response): void => {
    res.status(201).json(this.service.create(Number(req.params.matterId), req.body));
  };

  list = (req: Request, res: Response): void => {
    const { status, limit, offset } = req.query as unknown as {
      status?: UndertakingStatus;
      limit?: number;
      offset?: number;
    };
    res.json({ items: this.service.list(Number(req.params.matterId), { status }, limit, offset) });
  };

  getById = (req: Request, res: Response): void => {
    res.json(this.service.getById(Number(req.params.id)));
  };

  discharge = (req: Request, res: Response): void => {
    res.json(this.service.discharge(Number(req.params.id)));
  };
}
