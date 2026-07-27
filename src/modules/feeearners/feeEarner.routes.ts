import { Router } from 'express';
import type { Database } from '../../db/client';
import { validateRequest } from '../../middleware/validateRequest';
import { OfficeRepository } from '../offices/office.repository';
import { FeeEarnerController } from './feeEarner.controller';
import { FeeEarnerRepository } from './feeEarner.repository';
import {
  createFeeEarnerSchema,
  feeEarnerIdParamSchema,
  feeEarnerQuerySchema,
  officeIdParamSchema,
  updateFeeEarnerSchema,
} from './feeEarner.schema';
import { FeeEarnerService } from './feeEarner.service';

function controllerFor(db: Database): FeeEarnerController {
  return new FeeEarnerController(
    new FeeEarnerService(new FeeEarnerRepository(db), new OfficeRepository(db)),
  );
}

/** The feeearners of one office, mounted under /offices. */
export function createOfficeFeeEarnerRouter(db: Database): Router {
  const router = Router();
  const controller = controllerFor(db);

  router.post(
    '/:officeId/fee-earners',
    validateRequest({ params: officeIdParamSchema, body: createFeeEarnerSchema }),
    controller.create,
  );
  router.get(
    '/:officeId/fee-earners',
    validateRequest({ params: officeIdParamSchema, query: feeEarnerQuerySchema }),
    controller.list,
  );

  return router;
}

export function createFeeEarnerRouter(db: Database): Router {
  const router = Router();
  const controller = controllerFor(db);

  router.get('/:id', validateRequest({ params: feeEarnerIdParamSchema }), controller.getById);
  router.patch(
    '/:id',
    validateRequest({ params: feeEarnerIdParamSchema, body: updateFeeEarnerSchema }),
    controller.update,
  );

  return router;
}
