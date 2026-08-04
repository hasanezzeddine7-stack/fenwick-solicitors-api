import { z } from 'zod';
import { dayString } from '../../lib/schemas';
import { HEARING_STATUSES } from './hearing.types';

export const createHearingSchema = z
  .object({
    listedFor: dayString,
    court: z.string().min(1).max(120),
    note: z.string().min(1).max(120),
  })
  .strict();

export const hearingIdParamSchema = z.object({ id: z.coerce.number().int().positive() });
export const matterIdParamSchema = z.object({ matterId: z.coerce.number().int().positive() });

export const hearingQuerySchema = z
  .object({
    status: z.enum(HEARING_STATUSES as [string, ...string[]]).optional(),
    limit: z.coerce.number().int().min(1).max(200).optional(),
    offset: z.coerce.number().int().min(0).optional(),
  })
  .strict();

export const hearingOutcomeSchema = z
  .object({ status: z.enum(['attended', 'adjourned', 'vacated']) })
  .strict();
