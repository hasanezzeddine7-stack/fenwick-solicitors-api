import { z } from 'zod';

export const createFeeEarnerSchema = z
  .object({
    sraNumber: z.string().min(1).max(120),
    name: z.string().min(1).max(120),
    grade: z.enum(['partner', 'associate', 'trainee', 'paralegal']),
    hourlyRatePence: z.number().int().min(1000).max(200000),
  })
  .strict();

export const updateFeeEarnerSchema = z
  .object({
    grade: z.enum(['partner', 'associate', 'trainee', 'paralegal']).optional(),
    hourlyRatePence: z.number().int().min(1000).max(200000).optional(),
  })
  .strict()
  .refine((patch) => Object.keys(patch).length > 0, 'Say what to change');

export const feeEarnerIdParamSchema = z.object({ id: z.coerce.number().int().positive() });
export const officeIdParamSchema = z.object({ officeId: z.coerce.number().int().positive() });

export const feeEarnerQuerySchema = z
  .object({
    sraNumber: z.string().min(1).max(120).optional(),
    limit: z.coerce.number().int().min(1).max(200).optional(),
    offset: z.coerce.number().int().min(0).optional(),
  })
  .strict();
