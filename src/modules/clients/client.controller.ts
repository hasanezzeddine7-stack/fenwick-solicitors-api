import type { Request, Response } from 'express';
import type { ClientService } from './client.service';

export class ClientController {
  constructor(private readonly service: ClientService) {}

  create = (req: Request, res: Response): void => {
    res.status(201).json(this.service.create(req.body));
  };

  list = (req: Request, res: Response): void => {
    const { clientRef, limit, offset } = req.query as unknown as {
      clientRef?: string;
      limit?: number;
      offset?: number;
    };
    res.json({ items: this.service.list({ clientRef }, limit, offset) });
  };

  getById = (req: Request, res: Response): void => {
    res.json(this.service.getById(Number(req.params.id)));
  };
}
