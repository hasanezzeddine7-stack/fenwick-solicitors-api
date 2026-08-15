import type { Request, Response } from 'express';
import type { LetterService } from './letter.service';

export class LetterController {
  constructor(private readonly service: LetterService) {}

  create = (req: Request, res: Response): void => {
    res.status(201).json(this.service.create(Number(req.params.matterId), req.body));
  };

  list = (req: Request, res: Response): void => {
    const { direction, limit, offset } = req.query as unknown as {
      direction?: 'inbound' | 'outbound';
      limit?: number;
      offset?: number;
    };
    res.json({ items: this.service.list(Number(req.params.matterId), { direction }, limit, offset) });
  };

  getById = (req: Request, res: Response): void => {
    res.json(this.service.getById(Number(req.params.id)));
  };
}
