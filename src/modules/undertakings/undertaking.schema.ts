import { z } from 'zod';
import { dayString } from '../../lib/schemas';
import { UNDERTAKING_STATUSES } from './undertaking.types';

export const createUndertakingSchema = z
  .object({
    givenOn: dayString,
    wording: z.string().min(1).max(120),
  })
  .strict();

export const undertakingIdParamSchema = z.object({ id: z.coerce.number().int().positive() });
export const matterIdParamSchema = z.object({ matterId: z.coerce.number().int().positive() });

export const undertakingQuerySchema = z
  .object({
    status: z.enum(UNDERTAKING_STATUSES as [string, ...string[]]).optional(),
    limit: z.coerce.number().int().min(1).max(200).optional(),
    offset: z.coerce.number().int().min(0).optional(),
  })
  .strict();

export const undertakingDischargeSchema = z.object({ status: z.enum(['discharged']) }).strict();
