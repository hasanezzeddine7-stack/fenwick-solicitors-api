import { Router } from 'express';
import type { Database } from '../../db/client';
import { validateRequest } from '../../middleware/validateRequest';
import { ClientRepository } from '../clients/client.repository';
import { MatterController } from './matter.controller';
import { MatterRepository } from './matter.repository';
import {
  clientIdParamSchema,
  createMatterSchema,
  matterCloseSchema,
  matterIdParamSchema,
  matterQuerySchema,
} from './matter.schema';
import { MatterService } from './matter.service';

function controllerFor(db: Database): MatterController {
  return new MatterController(new MatterService(new MatterRepository(db), new ClientRepository(db)));
}

/** The matters of one client, mounted under /clients. */
export function createClientMatterRouter(db: Database): Router {
  const router = Router();
  const controller = controllerFor(db);

  router.post(
    '/:clientId/matters',
    validateRequest({ params: clientIdParamSchema, body: createMatterSchema }),
    controller.create,
  );
  router.get(
    '/:clientId/matters',
    validateRequest({ params: clientIdParamSchema, query: matterQuerySchema }),
    controller.list,
  );

  return router;
}

export function createMatterRouter(db: Database): Router {
  const router = Router();
  const controller = controllerFor(db);

  router.get('/:id', validateRequest({ params: matterIdParamSchema }), controller.getById);
  router.post(
    '/:id/close',
    validateRequest({ params: matterIdParamSchema, body: matterCloseSchema }),
    controller.close,
  );

  return router;
}
