import { Router } from 'express';
import type { Database } from '../../db/client';
import { validateRequest } from '../../middleware/validateRequest';
import { MatterRepository } from '../matters/matter.repository';
import { HearingController } from './hearing.controller';
import { HearingRepository } from './hearing.repository';
import {
  createHearingSchema,
  hearingIdParamSchema,
  hearingOutcomeSchema,
  hearingQuerySchema,
  matterIdParamSchema,
} from './hearing.schema';
import { HearingService } from './hearing.service';

function controllerFor(db: Database): HearingController {
  return new HearingController(new HearingService(new HearingRepository(db), new MatterRepository(db)));
}

/** The hearings of one matter, mounted under /matters. */
export function createMatterHearingRouter(db: Database): Router {
  const router = Router();
  const controller = controllerFor(db);

  router.post(
    '/:matterId/hearings',
    validateRequest({ params: matterIdParamSchema, body: createHearingSchema }),
    controller.create,
  );
  router.get(
    '/:matterId/hearings',
    validateRequest({ params: matterIdParamSchema, query: hearingQuerySchema }),
    controller.list,
  );

  return router;
}

export function createHearingRouter(db: Database): Router {
  const router = Router();
  const controller = controllerFor(db);

  router.get('/:id', validateRequest({ params: hearingIdParamSchema }), controller.getById);
  router.post(
    '/:id/outcome',
    validateRequest({ params: hearingIdParamSchema, body: hearingOutcomeSchema }),
    controller.record,
  );

  return router;
}
