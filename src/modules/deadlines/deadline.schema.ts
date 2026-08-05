import { z } from 'zod';
import { dayString } from '../../lib/schemas';
import { DEADLINE_STATUSES } from './deadline.types';

export const createDeadlineSchema = z
  .object({
    dueOn: dayString,
    description: z.string().min(1).max(120),
  })
  .strict();

export const deadlineIdParamSchema = z.object({ id: z.coerce.number().int().positive() });
export const matterIdParamSchema = z.object({ matterId: z.coerce.number().int().positive() });

export const deadlineQuerySchema = z
  .object({
    status: z.enum(DEADLINE_STATUSES as [string, ...string[]]).optional(),
    limit: z.coerce.number().int().min(1).max(200).optional(),
    offset: z.coerce.number().int().min(0).optional(),
  })
  .strict();

export const deadlineOutcomeSchema = z.object({ status: z.enum(['met', 'missed']) }).strict();
