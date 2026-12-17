import { z } from "zod";

export const paginationSchema = z.object({
  current_page: z.number().int().optional(),
  last_page: z.number().int().optional(),
  per_page: z.number().int().optional(),
  total: z.number().int().optional(),
});

export const apiEnvelopeSchema = <T extends z.ZodTypeAny>(dataSchema: T) =>
  z.object({
    success: z.boolean(),
    message: z.string().optional(),
    data: dataSchema,
    pagination: paginationSchema.optional(),
    errors: z.record(z.string(), z.array(z.string())).optional(),
  });

export type ApiEnvelope<T> = {
  success: boolean;
  message?: string;
  data: T;
  pagination?: z.infer<typeof paginationSchema>;
  errors?: Record<string, string[]>;
};
