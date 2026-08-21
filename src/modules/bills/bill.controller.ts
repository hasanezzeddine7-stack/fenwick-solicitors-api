import type { Request, Response } from 'express';
import type { BillService } from './bill.service';

export class BillController {
  constructor(private readonly service: BillService) {}

  create = (req: Request, res: Response): void => {
    res.status(201).json(this.service.create(req.body));
  };

  list = (req: Request, res: Response): void => {
    const { matterId, number, limit, offset } = req.query as unknown as {
      matterId?: number;
      number?: string;
      limit?: number;
      offset?: number;
    };
    res.json({ items: this.service.list({ matterId, number }, limit, offset) });
  };

  getById = (req: Request, res: Response): void => {
    res.json(this.service.getById(Number(req.params.id)));
  };
}
