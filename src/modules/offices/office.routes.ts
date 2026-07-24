import { Router } from 'express';
import type { Database } from '../../db/client';
import { validateRequest } from '../../middleware/validateRequest';
import { OfficeController } from './office.controller';
import { OfficeRepository } from './office.repository';
import { createOfficeSchema, officeIdParamSchema, officeQuerySchema } from './office.schema';
import { OfficeService } from './office.service';

function controllerFor(db: Database): OfficeController {
  return new OfficeController(new OfficeService(new OfficeRepository(db)));
}

export function createOfficeRouter(db: Database): Router {
  const router = Router();
  const controller = controllerFor(db);

  router.post('/', validateRequest({ body: createOfficeSchema }), controller.create);
  router.get('/', validateRequest({ query: officeQuerySchema }), controller.list);
  router.get('/:id', validateRequest({ params: officeIdParamSchema }), controller.getById);

  return router;
}
