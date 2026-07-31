import type { Request, Response } from 'express';
import type { MatterService } from './matter.service';
import type { MatterStatus } from './matter.types';

export class MatterController {
  constructor(private readonly service: MatterService) {}

  create = (req: Request, res: Response): void => {
    res.status(201).json(this.service.create(Number(req.params.clientId), req.body));
  };

  list = (req: Request, res: Response): void => {
    const { status, reference, area, limit, offset } = req.query as unknown as {
      status?: MatterStatus;
      reference?: string;
      area?: 'conveyancing' | 'litigation' | 'probate' | 'family' | 'commercial';
      limit?: number;
      offset?: number;
    };
    res.json({
      items: this.service.list(Number(req.params.clientId), { status, reference, area }, limit, offset),
    });
  };

  getById = (req: Request, res: Response): void => {
    res.json(this.service.getById(Number(req.params.id)));
  };

  close = (req: Request, res: Response): void => {
    res.json(this.service.close(Number(req.params.id)));
  };
}
