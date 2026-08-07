import { Router } from 'express';
import type { Database } from '../../db/client';
import { validateRequest } from '../../middleware/validateRequest';
import { MatterRepository } from '../matters/matter.repository';
import { DocumentController } from './document.controller';
import { DocumentRepository } from './document.repository';
import {
  createDocumentSchema,
  documentIdParamSchema,
  documentQuerySchema,
  matterIdParamSchema,
} from './document.schema';
import { DocumentService } from './document.service';

function controllerFor(db: Database): DocumentController {
  return new DocumentController(
    new DocumentService(new DocumentRepository(db), new MatterRepository(db)),
  );
}

/** The documents of one matter, mounted under /matters. */
export function createMatterDocumentRouter(db: Database): Router {
  const router = Router();
  const controller = controllerFor(db);

  router.post(
    '/:matterId/documents',
    validateRequest({ params: matterIdParamSchema, body: createDocumentSchema }),
    controller.create,
  );
  router.get(
    '/:matterId/documents',
    validateRequest({ params: matterIdParamSchema, query: documentQuerySchema }),
    controller.list,
  );

  return router;
}

export function createDocumentRouter(db: Database): Router {
  const router = Router();
  const controller = controllerFor(db);

  router.get('/:id', validateRequest({ params: documentIdParamSchema }), controller.getById);

  return router;
}
