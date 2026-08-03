import { Router } from 'express';
import type { Database } from '../../db/client';
import { validateRequest } from '../../middleware/validateRequest';
import { MatterRepository } from '../matters/matter.repository';
import { DisbursementController } from './disbursement.controller';
import { DisbursementRepository } from './disbursement.repository';
import {
  createDisbursementSchema,
  disbursementIdParamSchema,
  disbursementQuerySchema,
  matterIdParamSchema,
} from './disbursement.schema';
import { DisbursementService } from './disbursement.service';

function controllerFor(db: Database): DisbursementController {
  return new DisbursementController(
    new DisbursementService(new DisbursementRepository(db), new MatterRepository(db)),
  );
}

/** The disbursements of one matter, mounted under /matters. */
export function createMatterDisbursementRouter(db: Database): Router {
  const router = Router();
  const controller = controllerFor(db);

  router.post(
    '/:matterId/disbursements',
    validateRequest({ params: matterIdParamSchema, body: createDisbursementSchema }),
    controller.create,
  );
  router.get(
    '/:matterId/disbursements',
    validateRequest({ params: matterIdParamSchema, query: disbursementQuerySchema }),
    controller.list,
  );

  return router;
}

export function createDisbursementRouter(db: Database): Router {
  const router = Router();
  const controller = controllerFor(db);

  router.get('/:id', validateRequest({ params: disbursementIdParamSchema }), controller.getById);

  return router;
}
