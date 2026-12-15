import { z } from "zod";

/**
 * Auth payload schema
 */
export const authPayloadSchema = z.object({
  user: z.object({
    id: z.number().int().positive(),
    name: z.string().min(1),
    email: z.string().email(),
    role: z.enum(["admin", "mentor", "mentee"]),
    status: z.enum(["active", "inactive"]),
    email_verified_at: z.string().datetime().nullable(),
    created_at: z.string().datetime(),
    updated_at: z.string().datetime(),
  }),
  access_token: z.string().optional(),
  token_type: z.string().optional(),
});

/**
 * Error response schema
 */
export const apiErrorSchema = z.object({
  success: z.literal(false),
  message: z.string(),
  errors: z.record(z.array(z.string())).optional(),
});

/**
 * Generic success response wrapper
 */
export function successResponseSchema(dataSchema) {
  return z.object({
    success: z.literal(true),
    message: z.string(),
    data: dataSchema,
  });
}

/**
 * Paginated response schema
 */
export function paginatedResponseSchema(itemSchema) {
  return z.object({
    success: z.literal(true),
    message: z.string(),
    data: z.array(itemSchema),
    meta: z.object({
      current_page: z.number().int().positive(),
      last_page: z.number().int().nonnegative(),
      per_page: z.number().int().positive(),
      total: z.number().int().nonnegative(),
      from: z.number().int().nonnegative().nullable(),
      to: z.number().int().nonnegative().nullable(),
    }),
  });
}

/**
 * User profile schema
 */
export const profileSchema = z.object({
  user_id: z.number().int().positive(),
  industry_id: z.number().int().positive().nullable(),
  profile_photo: z.string().url().nullable(),
  cover_photo: z.string().url().nullable(),
  bio: z.string().nullable(),
  location: z.string().nullable(),
  job_title: z.string().nullable(),
  company: z.string().nullable(),
  experience_years: z.number().int().nonnegative(),
  education: z.string().nullable(),
  linkedin_url: z.string().url().nullable(),
  timezone: z.string(),
  avg_rating: z.string().regex(/^\d+(\.\d{1,2})?$/),
  total_reviews: z.number().int().nonnegative(),
  industry: z
    .object({
      id: z.number().int().positive(),
      name: z.string(),
      description: z.string().nullable(),
    })
    .nullable(),
});

/**
 * Mentor schema
 */
export const mentorSchema = z.object({
  id: z.number().int().positive(),
  name: z.string(),
  email: z.string().email(),
  role: z.literal("mentor"),
  status: z.literal("active"),
  profile: profileSchema,
  skills: z.array(
    z.object({
      id: z.number().int().positive(),
      name: z.string(),
    }),
  ),
});

/**
 * Mentor list item schema
 */
export const mentorListItemSchema = mentorSchema;

/**
 * Job schema
 */
export const jobSchema = z.object({
  id: z.number().int().positive(),
  title: z.string(),
  company: z.string(),
  location: z.string(),
  type: z.string(),
  category: z.string(),
  skills: z.array(z.string()),
  description: z.string(),
  salary: z.string(),
  posted_at: z.string().datetime(),
  is_active: z.boolean(),
});

/**
 * Session schema
 */
export const sessionSchema = z.object({
  id: z.number().int().positive(),
  mentor_id: z.number().int().positive(),
  mentee_id: z.number().int().positive(),
  topic: z.string(),
  message: z.string().nullable(),
  duration: z.number().int().positive(),
  meeting_type: z.enum(["online", "offline"]),
  meeting_link: z.string().url().nullable(),
  meeting_location: z.string().nullable(),
  status: z.enum([
    "pending",
    "approved",
    "rejected",
    "cancelled",
    "completed",
    "expired",
  ]),
  booked_slot: z.object({
    id: z.number().int().positive(),
    mentor_id: z.number().int().positive(),
    date: z.string().date(),
    start_time: z.string().time(),
    end_time: z.string().time(),
    status: z.enum(["available", "pending", "booked"]),
  }),
  mentor: z.object({
    id: z.number().int().positive(),
    name: z.string(),
    profile: z.object({
      job_title: z.string().nullable(),
      company: z.string().nullable(),
    }),
  }),
  mentee: z.object({
    id: z.number().int().positive(),
    name: z.string(),
    profile: z.object({
      job_title: z.string().nullable(),
      company: z.string().nullable(),
    }),
  }),
  feedback: z
    .object({
      id: z.number().int().positive(),
      rating: z.number().int().min(1).max(5),
      comment: z.string().nullable(),
    })
    .nullable(),
});

/**
 * Post schema
 */
export const postSchema = z.object({
  id: z.number().int().positive(),
  user_id: z.number().int().positive(),
  title: z.string(),
  content: z.string(),
  category: z.string(),
  status: z.enum(["published", "draft", "removed"]),
  created_at: z.string().datetime(),
  updated_at: z.string().datetime(),
  deleted_at: z.string().datetime().nullable(),
  user: z.object({
    id: z.number().int().positive(),
    name: z.string(),
    email: z.string().email(),
    role: z.enum(["admin", "mentor", "mentee"]),
    profile: z.object({
      job_title: z.string().nullable(),
      company: z.string().nullable(),
      profile_photo: z.string().url().nullable(),
    }),
  }),
});

/**
 * Industry schema
 */
export const industrySchema = z.object({
  id: z.number().int().positive(),
  name: z.string(),
  description: z.string().nullable(),
  created_at: z.string().datetime(),
  updated_at: z.string().datetime(),
});

/**
 * Skill schema
 */
export const skillSchema = z.object({
  id: z.number().int().positive(),
  name: z.string(),
  created_at: z.string().datetime(),
  updated_at: z.string().datetime(),
});

/**
 * Validate and parse response
 */
export function validateResponse(schema, data) {
  return schema.parse(data);
}

/**
 * Safe validate - returns { success, data, error }
 */
export function safeValidateResponse(schema, data) {
  const result = schema.safeParse(data);
  if (result.success) {
    return { success: true, data: result.data };
  }
  return { success: false, error: result.error };
}
