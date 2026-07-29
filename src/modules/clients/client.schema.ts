import { z } from 'zod';
import { dayString } from '../../lib/schemas';

export const createClientSchema = z
  .object({
    clientRef: z.string().min(1).max(120),
    name: z.string().min(1).max(120),
    onboardedOn: dayString,
  })
  .strict();

export const clientIdParamSchema = z.object({ id: z.coerce.number().int().positive() });

export const clientQuerySchema = z
  .object({
    clientRef: z.string().min(1).max(120).optional(),
    limit: z.coerce.number().int().min(1).max(200).optional(),
    offset: z.coerce.number().int().min(0).optional(),
  })
  .strict();
