import { z } from 'zod';
import { dayString } from '../../lib/schemas';

export const createTimeEntrySchema = z
  .object({
    feeEarnerId: z.number().int().positive(),
    workedOn: dayString,
    units: z.number().int().min(1).max(400),
    narrative: z.string().min(1).max(120),
  })
  .strict();

export const timeEntryIdParamSchema = z.object({ id: z.coerce.number().int().positive() });
export const matterIdParamSchema = z.object({ matterId: z.coerce.number().int().positive() });

export const timeEntryQuerySchema = z
  .object({
    feeEarnerId: z.coerce.number().int().positive().optional(),
    limit: z.coerce.number().int().min(1).max(200).optional(),
    offset: z.coerce.number().int().min(0).optional(),
  })
  .strict();
