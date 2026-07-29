import { Router } from 'express';
import type { Database } from '../../db/client';
import { validateRequest } from '../../middleware/validateRequest';
import { ClientController } from './client.controller';
import { ClientRepository } from './client.repository';
import { clientIdParamSchema, clientQuerySchema, createClientSchema } from './client.schema';
import { ClientService } from './client.service';

function controllerFor(db: Database): ClientController {
  return new ClientController(new ClientService(new ClientRepository(db)));
}

export function createClientRouter(db: Database): Router {
  const router = Router();
  const controller = controllerFor(db);

  router.post('/', validateRequest({ body: createClientSchema }), controller.create);
  router.get('/', validateRequest({ query: clientQuerySchema }), controller.list);
  router.get('/:id', validateRequest({ params: clientIdParamSchema }), controller.getById);

  return router;
}
