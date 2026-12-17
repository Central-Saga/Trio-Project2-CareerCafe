import { z } from "zod";

export const skillSchema = z.object({
  id: z.number().int().optional(),
  name: z.string(),
});

export const industrySchema = z.object({
  id: z.number().int().optional(),
  name: z.string(),
});

export const profileSchema = z.object({
  job_title: z.string().nullable().optional(),
  company: z.string().nullable().optional(),
  location: z.string().nullable().optional(),
  profile_photo: z.string().nullable().optional(),
  cover_photo: z.string().nullable().optional(),
  bio: z.string().nullable().optional(),
  experience_years: z.number().nullable().optional(),
  avg_rating: z.number().nullable().optional(),
  total_reviews: z.number().nullable().optional(),
  education: z.string().nullable().optional(),
  industry: industrySchema.nullable().optional(),
  hourly_rate: z.number().nullable().optional(),
  session_price: z.number().nullable().optional(),
});

export const userSchema = z.object({
  id: z.number().int(),
  name: z.string(),
  email: z.string().email().optional(),
  role: z.string().optional(),
  status: z.string().optional(),
  profile: profileSchema.nullable().optional(),
  skills: z.array(skillSchema).optional(),
  completed_sessions_count: z.number().int().optional(),
});

export const jobSchema = z.object({
  id: z.number().int(),
  title: z.string(),
  company: z.string().nullable().optional(),
  location: z.string().nullable().optional(),
  type: z.string().nullable().optional(),
  salary: z.string().nullable().optional(),
  description: z.string().nullable().optional(),
  requirements: z.array(z.string()).nullable().optional(),
  is_active: z.boolean().optional(),
});

export const postSchema = z.object({
  id: z.number().int(),
  title: z.string(),
  content: z.string(),
  category: z.string(),
  status: z.string().optional(),
  user_id: z.number().int().optional(),
  user: userSchema.partial().nullable().optional(),
  created_at: z.string().optional(),
  updated_at: z.string().optional(),
});

export const availabilitySchema = z.object({
  id: z.number().int(),
  mentor_id: z.number().int(),
  day_of_week: z.number().int(),
  start_time: z.string(),
  end_time: z.string(),
  is_active: z.boolean().optional(),
});

export const bookedSlotSchema = z.object({
  id: z.number().int(),
  mentor_id: z.number().int(),
  date: z.string(),
  start_time: z.string(),
  end_time: z.string(),
  status: z.string(),
});

export const sessionSchema = z.object({
  id: z.number().int(),
  mentor_id: z.number().int(),
  mentee_id: z.number().int(),
  booked_slot_id: z.number().int(),
  topic: z.string(),
  message: z.string(),
  duration: z.number().int(),
  meeting_type: z.string(),
  meeting_link: z.string().nullable().optional(),
  meeting_location: z.string().nullable().optional(),
  status: z.string(),
  mentor: userSchema.partial().nullable().optional(),
  mentee: userSchema.partial().nullable().optional(),
  booked_slot: bookedSlotSchema.nullable().optional(),
  created_at: z.string().optional(),
});

export const feedbackSchema = z.object({
  id: z.number().int(),
  session_id: z.number().int(),
  mentor_id: z.number().int(),
  mentee_id: z.number().int(),
  rating: z.number(),
  comment: z.string().nullable().optional(),
  created_at: z.string().optional(),
});

export const mentorApplicationSchema = z.object({
  id: z.number().int(),
  user_id: z.number().int(),
  full_name: z.string(),
  job_title: z.string(),
  company: z.string().nullable().optional(),
  location: z.string().nullable().optional(),
  experience_years: z.number().int(),
  education: z.string().nullable().optional(),
  industry_id: z.number().int().nullable().optional(),
  bio: z.string(),
  motivation: z.string(),
  linkedin_url: z.string().nullable().optional(),
  skills: z.array(z.string()).optional(),
  status: z.string(),
  rejection_reason: z.string().nullable().optional(),
  created_at: z.string().optional(),
});

export type Skill = z.infer<typeof skillSchema>;
export type Industry = z.infer<typeof industrySchema>;
export type Profile = z.infer<typeof profileSchema>;
export type User = z.infer<typeof userSchema>;
export type Job = z.infer<typeof jobSchema>;
export type Post = z.infer<typeof postSchema>;
export type Availability = z.infer<typeof availabilitySchema>;
export type BookedSlot = z.infer<typeof bookedSlotSchema>;
export type Session = z.infer<typeof sessionSchema>;
export type Feedback = z.infer<typeof feedbackSchema>;
export type MentorApplication = z.infer<typeof mentorApplicationSchema>;
