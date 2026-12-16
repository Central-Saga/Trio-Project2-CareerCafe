import { http, HttpResponse, delay } from "msw";

export const API_URL = "http://localhost:8000/api/v1";

export const successUser = {
  id: 1,
  name: "Tri Oriawan",
  email: "trioriawan@example.com",
  role: "mentee",
  status: "active",
  email_verified_at: null,
  created_at: "2026-01-01T00:00:00.000000Z",
  updated_at: "2026-01-01T00:00:00.000000Z",
};

export const mentorUser = {
  ...successUser,
  id: 2,
  name: "Wira Budhi",
  email: "wira@example.com",
  role: "mentor",
};

export const adminUser = {
  ...successUser,
  id: 3,
  name: "Admin Cafe",
  email: "admin@careercafe.test",
  role: "admin",
};

export const jobs = [
  {
    id: 10,
    title: "Frontend Engineer",
    company: "Career Cafe",
    location: "Denpasar",
    type: "Full Time",
    category: "Engineering",
    skills: ["React", "TypeScript"],
    description: "Bangun fitur web.",
    salary: "Rp 12-18 juta",
    posted_at: "2026-01-02T00:00:00.000000Z",
    is_active: true,
  },
];

export const mentors = [
  {
    id: 20,
    name: "Wira Budhi",
    email: "wira@example.com",
    role: "mentor",
    status: "active",
    profile: {
      user_id: 20,
      industry_id: 1,
      profile_photo: null,
      cover_photo: null,
      bio: "Mentor frontend.",
      location: "Denpasar",
      job_title: "Senior Engineer",
      company: "Career Cafe",
      experience_years: 6,
      education: "S.Kom",
      linkedin_url: null,
      timezone: "Asia/Makassar",
      avg_rating: "4.80",
      total_reviews: 12,
      industry: { id: 1, name: "Technology", description: "Teknologi" },
    },
    skills: [{ id: 1, name: "React" }],
  },
];

export const handlers = [
  http.get(`${API_URL.replace("/api/v1", "")}/sanctum/csrf-cookie`, () => {
    return new HttpResponse(null, {
      status: 204,
      headers: {
        "Set-Cookie": "XSRF-TOKEN=test-token; Path=/",
      },
    });
  }),

  http.post(`${API_URL}/login`, async ({ request }) => {
    const body = (await request.json()) as { email?: string; password?: string };

    await delay(5);

    if (!body.email || !body.password) {
      return HttpResponse.json(
        { success: false, message: "Email and password are required." },
        { status: 422 },
      );
    }

    if (body.password !== "password123") {
      return HttpResponse.json(
        { success: false, message: "The email or password is incorrect." },
        { status: 401 },
      );
    }

    const role = body.email.startsWith("admin")
      ? "admin"
      : body.email.startsWith("mentor")
        ? "mentor"
        : "mentee";

    const user =
      role === "admin" ? adminUser : role === "mentor" ? mentorUser : successUser;

    return HttpResponse.json({
      success: true,
      message: "Login successful.",
      data: { user, access_token: "test-token", token_type: "Bearer" },
    });
  }),

  http.post(`${API_URL}/register`, async ({ request }) => {
    const body = (await request.json()) as {
      name?: string;
      email?: string;
      password?: string;
      password_confirmation?: string;
    };

    await delay(5);

    if (!body.name || !body.email || !body.password) {
      return HttpResponse.json(
        {
          success: false,
          message: "Validation failed.",
          errors: {
            name: ["Name is required."],
            email: ["Email is required."],
            password: ["Password is required."],
          },
        },
        { status: 422 },
      );
    }

    if (body.password !== body.password_confirmation) {
      return HttpResponse.json(
        {
          success: false,
          message: "Validation failed.",
          errors: { password_confirmation: ["Passwords do not match."] },
        },
        { status: 422 },
      );
    }

    return HttpResponse.json(
      {
        success: true,
        message: "Registration successful.",
        data: { user: successUser },
      },
      { status: 201 },
    );
  }),

  http.get(`${API_URL}/jobs`, () => {
    return HttpResponse.json({
      success: true,
      message: "Jobs fetched.",
      data: jobs,
      meta: {
        current_page: 1,
        last_page: 1,
        per_page: 10,
        total: jobs.length,
        from: 1,
        to: jobs.length,
      },
    });
  }),

  http.get(`${API_URL}/mentors`, () => {
    return HttpResponse.json({
      success: true,
      message: "Mentors fetched.",
      data: mentors,
      meta: {
        current_page: 1,
        last_page: 1,
        per_page: 10,
        total: mentors.length,
        from: 1,
        to: mentors.length,
      },
    });
  }),
];
