import { z } from 'zod';
import { dayString } from '../../lib/schemas';

export const createLetterSchema = z
  .object({
    sentOn: dayString,
    direction: z.enum(['inbound', 'outbound']),
    summary: z.string().min(1).max(120),
  })
  .strict();

export const letterIdParamSchema = z.object({ id: z.coerce.number().int().positive() });
export const matterIdParamSchema = z.object({ matterId: z.coerce.number().int().positive() });

export const letterQuerySchema = z
  .object({
    direction: z.enum(['inbound', 'outbound']).optional(),
    limit: z.coerce.number().int().min(1).max(200).optional(),
    offset: z.coerce.number().int().min(0).optional(),
  })
  .strict();
