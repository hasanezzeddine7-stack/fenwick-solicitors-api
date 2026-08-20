import { Router } from 'express';
import type { Database } from '../../db/client';
import { validateRequest } from '../../middleware/validateRequest';
import { MatterRepository } from '../matters/matter.repository';
import { UndertakingController } from './undertaking.controller';
import { UndertakingRepository } from './undertaking.repository';
import {
  createUndertakingSchema,
  matterIdParamSchema,
  undertakingDischargeSchema,
  undertakingIdParamSchema,
  undertakingQuerySchema,
} from './undertaking.schema';
import { UndertakingService } from './undertaking.service';

function controllerFor(db: Database): UndertakingController {
  return new UndertakingController(
    new UndertakingService(new UndertakingRepository(db), new MatterRepository(db)),
  );
}

/** The undertakings of one matter, mounted under /matters. */
export function createMatterUndertakingRouter(db: Database): Router {
  const router = Router();
  const controller = controllerFor(db);

  router.post(
    '/:matterId/undertakings',
    validateRequest({ params: matterIdParamSchema, body: createUndertakingSchema }),
    controller.create,
  );
  router.get(
    '/:matterId/undertakings',
    validateRequest({ params: matterIdParamSchema, query: undertakingQuerySchema }),
    controller.list,
  );

  return router;
}

export function createUndertakingRouter(db: Database): Router {
  const router = Router();
  const controller = controllerFor(db);

  router.get('/:id', validateRequest({ params: undertakingIdParamSchema }), controller.getById);
  router.post(
    '/:id/discharge',
    validateRequest({ params: undertakingIdParamSchema, body: undertakingDischargeSchema }),
    controller.discharge,
  );

  return router;
}
