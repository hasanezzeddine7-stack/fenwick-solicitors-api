import { ConflictError, NotFoundError } from '../../lib/AppError';
import { pageFrom } from '../../lib/pagination';
import { BillRepository } from '../bills/bill.repository';
import type { PaymentFilter, PaymentRepository } from './payment.repository';
import type { NewPayment, Payment } from './payment.types';

/**
 * Payments.
 *
 * The rule the schema cannot hold: the payments against an invoice may reach its
 * gross and never pass it. Overpayment is a refund waiting to happen, and the
 * office would rather turn the extra away than raise a credit note.
 */
export class PaymentService {
  constructor(
    private readonly repo: PaymentRepository,
    private readonly bills: BillRepository,
  ) {}

  create(input: NewPayment): Payment {
    const bill = this.bills.findById(input.billId);
    if (!bill) throw new NotFoundError('bill', input.billId);

    const alreadyPaid = this.repo
      .forBill(input.billId)
      .reduce((total, payment) => total + payment.amountPence, 0);
    if (alreadyPaid + input.amountPence > bill.totalPence) {
      const left = bill.totalPence - alreadyPaid;
      throw new ConflictError(
        `only ${left} pence outstanding on invoice ${bill.number}, ${input.amountPence} offered`,
      );
    }

    return this.repo.create(input);
  }

  list(filter: PaymentFilter, limit?: number, offset?: number): Payment[] {
    return this.repo.list(pageFrom(limit, offset), filter);
  }

  getById(id: number): Payment {
    const payment = this.repo.findById(id);
    if (!payment) throw new NotFoundError('payment', id);
    return payment;
  }

  /** Gross, received and remaining on one invoice. */
  outstanding(billId: number): {
    billId: number;
    grossPence: number;
    paidPence: number;
    outstandingPence: number;
  } {
    const bill = this.bills.findById(billId);
    if (!bill) throw new NotFoundError('bill', billId);
    const paidPence = this.repo
      .forBill(billId)
      .reduce((total, payment) => total + payment.amountPence, 0);
    return {
      billId,
      grossPence: bill.totalPence,
      paidPence,
      outstandingPence: bill.totalPence - paidPence,
    };
  }
}
