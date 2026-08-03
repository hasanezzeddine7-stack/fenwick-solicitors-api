import { Router } from 'express';
import type { Database } from '../../db/client';
import { validateRequest } from '../../middleware/validateRequest';
import { FeeEarnerRepository } from '../feeearners/feeEarner.repository';
import { MatterRepository } from '../matters/matter.repository';
import { TimeEntryController } from './timeEntry.controller';
import { TimeEntryRepository } from './timeEntry.repository';
import {
  createTimeEntrySchema,
  matterIdParamSchema,
  timeEntryIdParamSchema,
  timeEntryQuerySchema,
} from './timeEntry.schema';
import { TimeEntryService } from './timeEntry.service';

function controllerFor(db: Database): TimeEntryController {
  return new TimeEntryController(
    new TimeEntryService(
      new TimeEntryRepository(db),
      new MatterRepository(db),
      new FeeEarnerRepository(db),
    ),
  );
}

/** The timeentries of one matter, mounted under /matters. */
export function createMatterTimeEntryRouter(db: Database): Router {
  const router = Router();
  const controller = controllerFor(db);

  router.post(
    '/:matterId/time-entries',
    validateRequest({ params: matterIdParamSchema, body: createTimeEntrySchema }),
    controller.create,
  );
  router.get(
    '/:matterId/time-entries',
    validateRequest({ params: matterIdParamSchema, query: timeEntryQuerySchema }),
    controller.list,
  );

  return router;
}

export function createTimeEntryRouter(db: Database): Router {
  const router = Router();
  const controller = controllerFor(db);

  router.get('/:id', validateRequest({ params: timeEntryIdParamSchema }), controller.getById);

  return router;
}
