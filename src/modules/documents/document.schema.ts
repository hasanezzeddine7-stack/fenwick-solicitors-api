import { z } from 'zod';
import { dayString } from '../../lib/schemas';

export const createDocumentSchema = z
  .object({
    filedOn: dayString,
    title: z.string().min(1).max(120),
    kind: z.enum(['contract', 'statement', 'order', 'correspondence', 'other']),
  })
  .strict();

export const documentIdParamSchema = z.object({ id: z.coerce.number().int().positive() });
export const matterIdParamSchema = z.object({ matterId: z.coerce.number().int().positive() });

export const documentQuerySchema = z
  .object({
    kind: z.enum(['contract', 'statement', 'order', 'correspondence', 'other']).optional(),
    limit: z.coerce.number().int().min(1).max(200).optional(),
    offset: z.coerce.number().int().min(0).optional(),
  })
  .strict();
