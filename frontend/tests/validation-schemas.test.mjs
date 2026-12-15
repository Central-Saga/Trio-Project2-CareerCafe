import test from 'node:test';
import assert from 'node:assert/strict';
import { z } from 'zod';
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
} from '../lib/validation-schemas.mjs';

const sampleAuthPayload = {
  user: {
    id: 1,
    name: 'Test User',
    email: 'test@example.com',
    role: 'mentee',
    status: 'active',
    email_verified_at: '2026-01-01T00:00:00.000Z',
    created_at: '2026-01-01T00:00:00.000Z',
    updated_at: '2026-01-01T00:00:00.000Z',
  },
  access_token: 'token123',
  token_type: 'Bearer',
};

const sampleMentorListItem = {
  id: 1,
  name: 'Mentor Name',
  email: 'mentor@example.com',
  role: 'mentor',
  status: 'active',
  profile: {
    user_id: 1,
    industry_id: 1,
    profile_photo: null,
    cover_photo: null,
    bio: 'Bio',
    location: 'Bali',
    job_title: 'Engineer',
    company: 'TechCo',
    experience_years: 5,
    education: 'BS',
    linkedin_url: 'https://linkedin.com/in/mentor',
    timezone: 'Asia/Jakarta',
    avg_rating: '4.50',
    total_reviews: 10,
    industry: {
      id: 1,
      name: 'Technology',
      description: 'Tech',
    },
  },
  skills: [{ id: 1, name: 'Laravel' }],
};

const sampleJob = {
  id: 1,
  title: 'Fullstack Developer',
  company: 'TechBali',
  location: 'Denpasar, Bali',
  type: 'Full Time',
  category: 'Technology',
  skills: ['Laravel', 'Next.js'],
  description: 'Build apps',
  salary: 'Rp 6jt - 9jt',
  posted_at: '2026-01-01T00:00:00.000Z',
  is_active: true,
};

test('validateResponse parses valid auth payload', () => {
  const result = validateResponse(authPayloadSchema, sampleAuthPayload);
  assert.equal(result.user.id, 1);
  assert.equal(result.user.role, 'mentee');
});

test('validateResponse throws on invalid auth payload', () => {
  assert.throws(() => {
    validateResponse(authPayloadSchema, { user: { ...sampleAuthPayload.user, role: 'invalid' } });
  }, z.ZodError);
});

test('safeValidateResponse returns success on valid data', () => {
  const result = safeValidateResponse(authPayloadSchema, sampleAuthPayload);
  assert.equal(result.success, true);
  if (result.success) assert.equal(result.data.user.id, 1);
});

test('safeValidateResponse returns error on invalid data', () => {
  const result = safeValidateResponse(authPayloadSchema, { user: null });
  assert.equal(result.success, false);
  if (!result.success) assert.ok(result.error instanceof z.ZodError);
});

test('paginatedResponseSchema validates paginated mentor list', () => {
  const schema = paginatedResponseSchema(mentorListItemSchema);
  const payload = {
    success: true,
    message: 'OK',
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
  assert.equal(result.data.length, 1);
});

test('jobSchema validates job data', () => {
  const result = validateResponse(jobSchema, sampleJob);
  assert.equal(result.id, 1);
  assert.ok(result.skills.includes('Laravel'));
});

test('industrySchema validates industry', () => {
  const result = validateResponse(industrySchema, {
    id: 1,
    name: 'Technology',
    description: 'Software development',
    created_at: '2026-01-01T00:00:00.000Z',
    updated_at: '2026-01-01T00:00:00.000Z',
  });
  assert.equal(result.name, 'Technology');
});

test('skillSchema validates skill', () => {
  const result = validateResponse(skillSchema, {
    id: 1,
    name: 'Laravel',
    created_at: '2026-01-01T00:00:00.000Z',
    updated_at: '2026-01-01T00:00:00.000Z',
  });
  assert.equal(result.name, 'Laravel');
});

test('successResponseSchema wraps data schema', () => {
  const wrapper = successResponseSchema(jobSchema);
  const payload = { success: true, message: 'OK', data: sampleJob };
  const result = validateResponse(wrapper, payload);
  assert.equal(result.data.id, 1);
});

test('apiErrorSchema validates error response', () => {
  const result = validateResponse(apiErrorSchema, {
    success: false,
    message: 'Validation failed',
    errors: { email: ['Email already exists'] },
  });
  assert.equal(result.success, false);
  assert.ok(result.errors?.email.includes('Email already exists'));
});

test('sessionSchema validates mentoring session', () => {
  const result = validateResponse(sessionSchema, {
    id: 1,
    mentor_id: 2,
    mentee_id: 3,
    topic: 'Career planning',
    message: 'Discuss career path',
    duration: 45,
    meeting_type: 'online',
    meeting_link: 'https://meet.google.com/abc-defg-hij',
    meeting_location: null,
    status: 'completed',
    booked_slot: {
      id: 5,
      mentor_id: 2,
      date: '2030-01-07',
      start_time: '10:00:00',
      end_time: '10:45:00',
      status: 'booked',
    },
    mentor: {
      id: 2,
      name: 'Mentor Name',
      profile: { job_title: 'Engineer', company: 'TechCo' },
    },
    mentee: {
      id: 3,
      name: 'Mentee Name',
      profile: { job_title: 'Student', company: null },
    },
    feedback: { id: 9, rating: 5, comment: 'Great session' },
  });
  assert.equal(result.status, 'completed');
  assert.equal(result.feedback.rating, 5);
});

test('postSchema validates community post', () => {
  const result = validateResponse(postSchema, {
    id: 1,
    user_id: 2,
    title: 'Career Story',
    content: 'My career journey',
    category: 'Career Story',
    status: 'published',
    created_at: '2026-01-01T00:00:00.000Z',
    updated_at: '2026-01-01T00:00:00.000Z',
    deleted_at: null,
    user: {
      id: 2,
      name: 'Author',
      email: 'author@example.com',
      role: 'mentee',
      profile: {
        job_title: 'Student',
        company: null,
        profile_photo: null,
      },
    },
  });
  assert.equal(result.title, 'Career Story');
  assert.equal(result.user.role, 'mentee');
});
