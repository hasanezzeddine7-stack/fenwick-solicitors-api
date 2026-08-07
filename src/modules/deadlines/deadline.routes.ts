import { Router } from 'express';
import type { Database } from '../../db/client';
import { validateRequest } from '../../middleware/validateRequest';
import { MatterRepository } from '../matters/matter.repository';
import { DeadlineController } from './deadline.controller';
import { DeadlineRepository } from './deadline.repository';
import {
  createDeadlineSchema,
  deadlineIdParamSchema,
  deadlineOutcomeSchema,
  deadlineQuerySchema,
  matterIdParamSchema,
} from './deadline.schema';
import { DeadlineService } from './deadline.service';

function controllerFor(db: Database): DeadlineController {
  return new DeadlineController(
    new DeadlineService(new DeadlineRepository(db), new MatterRepository(db)),
  );
}

/** The deadlines of one matter, mounted under /matters. */
export function createMatterDeadlineRouter(db: Database): Router {
  const router = Router();
  const controller = controllerFor(db);

  router.post(
    '/:matterId/deadlines',
    validateRequest({ params: matterIdParamSchema, body: createDeadlineSchema }),
    controller.create,
  );
  router.get(
    '/:matterId/deadlines',
    validateRequest({ params: matterIdParamSchema, query: deadlineQuerySchema }),
    controller.list,
  );

  return router;
}

export function createDeadlineRouter(db: Database): Router {
  const router = Router();
  const controller = controllerFor(db);

  router.get('/:id', validateRequest({ params: deadlineIdParamSchema }), controller.getById);
  router.post(
    '/:id/outcome',
    validateRequest({ params: deadlineIdParamSchema, body: deadlineOutcomeSchema }),
    controller.record,
  );

  return router;
}
