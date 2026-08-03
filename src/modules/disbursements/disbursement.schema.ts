import { z } from 'zod';
import { dayString } from '../../lib/schemas';

export const createDisbursementSchema = z
  .object({
    incurredOn: dayString,
    description: z.string().min(1).max(120),
    amountPence: z.number().int().min(0).max(100000000),
  })
  .strict();

export const disbursementIdParamSchema = z.object({ id: z.coerce.number().int().positive() });
export const matterIdParamSchema = z.object({ matterId: z.coerce.number().int().positive() });

export const disbursementQuerySchema = z
  .object({
    limit: z.coerce.number().int().min(1).max(200).optional(),
    offset: z.coerce.number().int().min(0).optional(),
  })
  .strict();
