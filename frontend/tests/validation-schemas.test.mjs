import { describe, it, expect } from "vitest";
import { z } from "zod";
import {
  authPayloadSchema,
  apiErrorSchema,
  successResponseSchema,
  paginatedResponseSchema,
  mentorListItemSchema,
  jobSchema,
  sessionSchema,
  postSchema,
  industrySchema,
  skillSchema,
  validateResponse,
  safeValidateResponse,
} from "../lib/validation-schemas.mjs";

const sampleAuthPayload = {
  user: {
    id: 1,
    name: "Test User",
    email: "test@example.com",
    role: "mentee",
    status: "active",
    email_verified_at: "2026-01-01T00:00:00.000Z",
    created_at: "2026-01-01T00:00:00.000Z",
    updated_at: "2026-01-01T00:00:00.000Z",
  },
  access_token: "token123",
  token_type: "Bearer",
};

const sampleMentorListItem = {
  id: 1,
  name: "Mentor Name",
  email: "mentor@example.com",
  role: "mentor",
  status: "active",
  profile: {
    user_id: 1,
    industry_id: 1,
    profile_photo: null,
    cover_photo: null,
    bio: "Bio",
    location: "Bali",
    job_title: "Engineer",
    company: "TechCo",
    experience_years: 5,
    education: "BS",
    linkedin_url: "https://linkedin.com/in/mentor",
    timezone: "Asia/Jakarta",
    avg_rating: "4.50",
    total_reviews: 10,
    industry: {
      id: 1,
      name: "Technology",
      description: "Tech",
    },
  },
  skills: [{ id: 1, name: "Laravel" }],
};

const sampleJob = {
  id: 1,
  title: "Fullstack Developer",
  company: "TechBali",
  location: "Denpasar, Bali",
  type: "Full Time",
  category: "Technology",
  skills: ["Laravel", "Next.js"],
  description: "Build apps",
  salary: "Rp 6jt - 9jt",
  posted_at: "2026-01-01T00:00:00.000Z",
  is_active: true,
};

describe("validation-schemas", () => {
  it("validateResponse parses valid auth payload", () => {
    const result = validateResponse(authPayloadSchema, sampleAuthPayload);
    expect(result.user.id).toBe(1);
    expect(result.user.role).toBe("mentee");
  });

  it("validateResponse throws on invalid auth payload", () => {
    expect(() => {
      validateResponse(authPayloadSchema, {
        user: { ...sampleAuthPayload.user, role: "invalid" },
      });
    }).toThrow(z.ZodError);
  });

  it("safeValidateResponse returns success on valid data", () => {
    const result = safeValidateResponse(authPayloadSchema, sampleAuthPayload);
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.user.id).toBe(1);
  });

  it("safeValidateResponse returns error on invalid data", () => {
    const result = safeValidateResponse(authPayloadSchema, { user: null });
    expect(result.success).toBe(false);
    if (!result.success) expect(result.error).toBeInstanceOf(z.ZodError);
  });

  it("paginatedResponseSchema validates paginated mentor list", () => {
    const schema = paginatedResponseSchema(mentorListItemSchema);
    const payload = {
      success: true,
      message: "OK",
      data: [sampleMentorListItem],
      meta: {
        current_page: 1,
        last_page: 1,
        per_page: 15,
        total: 1,
        from: 1,
        to: 1,
      },
    };
    const result = validateResponse(schema, payload);
    expect(result.data.length).toBe(1);
  });

  it("jobSchema validates job data", () => {
    const result = validateResponse(jobSchema, sampleJob);
    expect(result.id).toBe(1);
    expect(result.skills).toContain("Laravel");
  });

  it("industrySchema validates industry", () => {
    const result = validateResponse(industrySchema, {
      id: 1,
      name: "Technology",
      description: "Software development",
      created_at: "2026-01-01T00:00:00.000Z",
      updated_at: "2026-01-01T00:00:00.000Z",
    });
    expect(result.name).toBe("Technology");
  });

  it("skillSchema validates skill", () => {
    const result = validateResponse(skillSchema, {
      id: 1,
      name: "Laravel",
      created_at: "2026-01-01T00:00:00.000Z",
      updated_at: "2026-01-01T00:00:00.000Z",
    });
    expect(result.name).toBe("Laravel");
  });

  it("successResponseSchema wraps data schema", () => {
    const wrapper = successResponseSchema(jobSchema);
    const payload = { success: true, message: "OK", data: sampleJob };
    const result = validateResponse(wrapper, payload);
    expect(result.data.id).toBe(1);
  });

  it("apiErrorSchema validates error response", () => {
    const result = validateResponse(apiErrorSchema, {
      success: false,
      message: "Validation failed",
      errors: { email: ["Email already exists"] },
    });
    expect(result.success).toBe(false);
    expect(result.errors?.email).toContain("Email already exists");
  });

  it("sessionSchema validates mentoring session", () => {
    const result = validateResponse(sessionSchema, {
      id: 1,
      mentor_id: 2,
      mentee_id: 3,
      topic: "Career planning",
      message: "Discuss career path",
      duration: 45,
      meeting_type: "online",
      meeting_link: "https://meet.google.com/abc-defg-hij",
      meeting_location: null,
      status: "completed",
      booked_slot: {
        id: 5,
        mentor_id: 2,
        date: "2030-01-07",
        start_time: "10:00:00",
        end_time: "10:45:00",
        status: "booked",
      },
      mentor: {
        id: 2,
        name: "Mentor Name",
        profile: { job_title: "Engineer", company: "TechCo" },
      },
      mentee: {
        id: 3,
        name: "Mentee Name",
        profile: { job_title: "Student", company: null },
      },
      feedback: { id: 9, rating: 5, comment: "Great session" },
    });
    expect(result.status).toBe("completed");
    expect(result.feedback.rating).toBe(5);
  });

  it("postSchema validates community post", () => {
    const result = validateResponse(postSchema, {
      id: 1,
      user_id: 2,
      title: "Career Story",
      content: "My career journey",
      category: "Career Story",
      status: "published",
      created_at: "2026-01-01T00:00:00.000Z",
      updated_at: "2026-01-01T00:00:00.000Z",
      deleted_at: null,
      user: {
        id: 2,
        name: "Author",
        email: "author@example.com",
        role: "mentee",
        profile: {
          job_title: "Student",
          company: null,
          profile_photo: null,
        },
      },
    });
    expect(result.title).toBe("Career Story");
    expect(result.user.role).toBe("mentee");
  });
});
