import { Router } from 'express';
import type { Database } from '../../db/client';
import { validateRequest } from '../../middleware/validateRequest';
import { DisbursementRepository } from '../disbursements/disbursement.repository';
import { MatterRepository } from '../matters/matter.repository';
import { TimeEntryRepository } from '../timeentries/timeEntry.repository';
import { BillController } from './bill.controller';
import { BillRepository } from './bill.repository';
import { billIdParamSchema, billQuerySchema, createBillSchema } from './bill.schema';
import { BillService } from './bill.service';

function controllerFor(db: Database): BillController {
  return new BillController(
    new BillService(
      new BillRepository(db),
      new MatterRepository(db),
      new TimeEntryRepository(db),
      new DisbursementRepository(db),
    ),
  );
}

export function createBillRouter(db: Database): Router {
  const router = Router();
  const controller = controllerFor(db);

  router.post('/', validateRequest({ body: createBillSchema }), controller.create);
  router.get('/', validateRequest({ query: billQuerySchema }), controller.list);
  router.get('/:id', validateRequest({ params: billIdParamSchema }), controller.getById);

  return router;
}
