import type { Request, Response } from 'express';
import type { PaymentService } from './payment.service';

export class PaymentController {
  constructor(private readonly service: PaymentService) {}

  create = (req: Request, res: Response): void => {
    res.status(201).json(this.service.create(req.body));
  };

  list = (req: Request, res: Response): void => {
    const { billId, method, limit, offset } = req.query as unknown as {
      billId?: number;
      method?: 'card' | 'cash' | 'bank_transfer';
      limit?: number;
      offset?: number;
    };
    res.json({ items: this.service.list({ billId, method }, limit, offset) });
  };

  getById = (req: Request, res: Response): void => {
    res.json(this.service.getById(Number(req.params.id)));
  };

  outstanding = (req: Request, res: Response): void => {
    res.json(this.service.outstanding(Number(req.params.billId)));
  };
}
