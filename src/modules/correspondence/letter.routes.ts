import { Router } from 'express';
import type { Database } from '../../db/client';
import { validateRequest } from '../../middleware/validateRequest';
import { MatterRepository } from '../matters/matter.repository';
import { LetterController } from './letter.controller';
import { LetterRepository } from './letter.repository';
import {
  createLetterSchema,
  letterIdParamSchema,
  letterQuerySchema,
  matterIdParamSchema,
} from './letter.schema';
import { LetterService } from './letter.service';

function controllerFor(db: Database): LetterController {
  return new LetterController(new LetterService(new LetterRepository(db), new MatterRepository(db)));
}

/** The correspondence of one matter, mounted under /matters. */
export function createMatterLetterRouter(db: Database): Router {
  const router = Router();
  const controller = controllerFor(db);

  router.post(
    '/:matterId/correspondence',
    validateRequest({ params: matterIdParamSchema, body: createLetterSchema }),
    controller.create,
  );
  router.get(
    '/:matterId/correspondence',
    validateRequest({ params: matterIdParamSchema, query: letterQuerySchema }),
    controller.list,
  );

  return router;
}

export function createLetterRouter(db: Database): Router {
  const router = Router();
  const controller = controllerFor(db);

  router.get('/:id', validateRequest({ params: letterIdParamSchema }), controller.getById);

  return router;
}
