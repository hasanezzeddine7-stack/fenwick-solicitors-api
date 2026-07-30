import { z } from 'zod';
import { dayString } from '../../lib/schemas';
import { MATTER_STATUSES } from './matter.types';

export const createMatterSchema = z
  .object({
    reference: z.string().min(1).max(120),
    area: z.enum(['conveyancing', 'litigation', 'probate', 'family', 'commercial']),
    openedOn: dayString,
  })
  .strict();

export const matterIdParamSchema = z.object({ id: z.coerce.number().int().positive() });
export const clientIdParamSchema = z.object({ clientId: z.coerce.number().int().positive() });

export const matterQuerySchema = z
  .object({
    status: z.enum(MATTER_STATUSES as [string, ...string[]]).optional(),
    reference: z.string().min(1).max(120).optional(),
    area: z.enum(['conveyancing', 'litigation', 'probate', 'family', 'commercial']).optional(),
    limit: z.coerce.number().int().min(1).max(200).optional(),
    offset: z.coerce.number().int().min(0).optional(),
  })
  .strict();

export const matterCloseSchema = z.object({ status: z.enum(['closed']) }).strict();
