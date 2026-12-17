import { z } from "zod";
import { API_BASE_URL, apiFetch } from "./client";
import { apiEnvelopeSchema, type ApiEnvelope } from "./schemas/envelope";
import {
  jobSchema,
  userSchema,
  postSchema,
  sessionSchema,
  availabilitySchema,
  feedbackSchema,
  mentorApplicationSchema,
  type Job,
  type User,
  type Post,
  type Session,
  type Availability,
  type Feedback,
  type MentorApplication,
} from "./schemas/resources";

type QueryParams = Record<string, string | number | undefined>;

function buildUrl(path: string, params?: QueryParams): string {
  const url = new URL(`${API_BASE_URL}${path}`);

  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null) {
        url.searchParams.append(key, String(value));
      }
    }
  }

  return url.toString();
}

async function requestEnvelope<T>(
  url: string,
  dataSchema: z.ZodType<T>,
  init?: RequestInit,
): Promise<ApiEnvelope<T>> {
  const response = await apiFetch(url, init);

  if (!response.ok) {
    throw new Error(`API request failed (${response.status}).`);
  }

  return apiEnvelopeSchema(dataSchema).parse(await response.json());
}

async function requestData<T>(
  url: string,
  dataSchema: z.ZodType<T>,
  init?: RequestInit,
): Promise<T> {
  const envelope = await requestEnvelope(url, dataSchema, init);
  return envelope.data;
}

export const jobsApi = {
  list(params?: QueryParams): Promise<ApiEnvelope<Job[]>> {
    return requestEnvelope(buildUrl("/jobs", params), z.array(jobSchema));
  },
  get(jobId: number): Promise<ApiEnvelope<Job>> {
    return requestEnvelope(buildUrl(`/jobs/${jobId}`), jobSchema);
  },
  async apply(jobId: number, formData: FormData): Promise<ApiEnvelope<unknown>> {
    return requestEnvelope(
      buildUrl(`/jobs/${jobId}/apply`),
      z.unknown(),
      { method: "POST", body: formData },
    );
  },
};

export const mentorsApi = {
  list(params?: QueryParams): Promise<ApiEnvelope<User[]>> {
    return requestEnvelope(buildUrl("/mentors", params), z.array(userSchema));
  },
  get(mentorId: number): Promise<ApiEnvelope<User>> {
    return requestEnvelope(buildUrl(`/mentors/${mentorId}`), userSchema);
  },
};

export const postsApi = {
  list(params?: QueryParams): Promise<ApiEnvelope<Post[]>> {
    return requestEnvelope(buildUrl("/posts", params), z.array(postSchema));
  },
  get(postId: number): Promise<ApiEnvelope<Post>> {
    return requestEnvelope(buildUrl(`/posts/${postId}`), postSchema);
  },
  create(data: { title: string; content: string; category: string }): Promise<ApiEnvelope<Post>> {
    return requestEnvelope(buildUrl("/posts"), postSchema, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
  },
  update(postId: number, data: { title: string; content: string; category: string }): Promise<ApiEnvelope<Post>> {
    return requestEnvelope(buildUrl(`/posts/${postId}`), postSchema, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
  },
  delete(postId: number): Promise<Response> {
    return apiFetch(buildUrl(`/posts/${postId}`), { method: "DELETE" });
  },
};

export const authApi = {
  login(credentials: { email: string; password: string }): Promise<ApiEnvelope<User>> {
    return requestEnvelope(buildUrl("/login"), userSchema, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(credentials),
    });
  },
  register(data: {
    name: string;
    email: string;
    password: string;
    role?: string;
  }): Promise<ApiEnvelope<User>> {
    return requestEnvelope(buildUrl("/register"), userSchema, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
  },
  logout(): Promise<Response> {
    return apiFetch(buildUrl("/logout"), { method: "POST" });
  },
  logoutAll(): Promise<Response> {
    return apiFetch(buildUrl("/logout-all"), { method: "POST" });
  },
};

export const profileApi = {
  me(): Promise<ApiEnvelope<User>> {
    return requestEnvelope(buildUrl("/me"), userSchema);
  },
  get(): Promise<ApiEnvelope<User>> {
    return requestEnvelope(buildUrl("/profile"), userSchema);
  },
  update(data: Record<string, unknown>): Promise<ApiEnvelope<User>> {
    return requestEnvelope(buildUrl("/profile"), userSchema, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
  },
  uploadPhoto(file: File): Promise<ApiEnvelope<unknown>> {
    const formData = new FormData();
    formData.append("photo", file);
    return requestEnvelope(buildUrl("/profile/photo"), z.unknown(), {
      method: "POST",
      body: formData,
    });
  },
  uploadCover(file: File): Promise<ApiEnvelope<unknown>> {
    const formData = new FormData();
    formData.append("cover", file);
    return requestEnvelope(buildUrl("/profile/cover"), z.unknown(), {
      method: "POST",
      body: formData,
    });
  },
  deletePhoto(): Promise<Response> {
    return apiFetch(buildUrl("/profile/photo"), { method: "DELETE" });
  },
  deleteCover(): Promise<Response> {
    return apiFetch(buildUrl("/profile/cover"), { method: "DELETE" });
  },
};

export const sessionsApi = {
  list(params?: QueryParams): Promise<ApiEnvelope<Session[]>> {
    return requestEnvelope(buildUrl("/sessions", params), z.array(sessionSchema));
  },
  get(sessionId: number): Promise<ApiEnvelope<Session>> {
    return requestEnvelope(buildUrl(`/sessions/${sessionId}`), sessionSchema);
  },
  create(data: {
    booked_slot_id: number;
    topic: string;
    message: string;
    duration: number;
    meeting_type: "online" | "offline";
    meeting_link?: string;
    meeting_location?: string;
  }): Promise<ApiEnvelope<Session>> {
    return requestEnvelope(buildUrl("/sessions"), sessionSchema, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
  },
  approve(sessionId: number): Promise<ApiEnvelope<Session>> {
    return requestEnvelope(buildUrl(`/sessions/${sessionId}/approve`), sessionSchema, {
      method: "POST",
    });
  },
  reject(sessionId: number): Promise<ApiEnvelope<Session>> {
    return requestEnvelope(buildUrl(`/sessions/${sessionId}/reject`), sessionSchema, {
      method: "POST",
    });
  },
  complete(sessionId: number): Promise<ApiEnvelope<Session>> {
    return requestEnvelope(buildUrl(`/sessions/${sessionId}/complete`), sessionSchema, {
      method: "POST",
    });
  },
};

export const availabilityApi = {
  list(mentorId: number): Promise<ApiEnvelope<Availability[]>> {
    return requestEnvelope(
      buildUrl(`/mentors/${mentorId}/availability`),
      z.array(availabilitySchema),
    );
  },
  save(data: {
    availabilities: Array<{
      day_of_week: number;
      start_time: string;
      end_time: string;
    }>;
  }): Promise<ApiEnvelope<Availability[]>> {
    return requestEnvelope(buildUrl("/availability"), z.array(availabilitySchema), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
  },
};

export const feedbackApi = {
  list(mentorId: number): Promise<ApiEnvelope<Feedback[]>> {
    return requestEnvelope(
      buildUrl(`/mentors/${mentorId}/feedbacks`),
      z.array(feedbackSchema),
    );
  },
  create(sessionId: number, data: { rating: number; comment?: string }): Promise<ApiEnvelope<Feedback>> {
    return requestEnvelope(buildUrl(`/sessions/${sessionId}/feedback`), feedbackSchema, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
  },
};

export const mentorApplicationsApi = {
  list(params?: QueryParams): Promise<ApiEnvelope<MentorApplication[]>> {
    return requestEnvelope(
      buildUrl("/mentor-applications", params),
      z.array(mentorApplicationSchema),
    );
  },
  my(): Promise<ApiEnvelope<MentorApplication[]>> {
    return requestEnvelope(
      buildUrl("/mentor-applications/my"),
      z.array(mentorApplicationSchema),
    );
  },
  create(formData: FormData): Promise<ApiEnvelope<MentorApplication>> {
    return requestEnvelope(buildUrl("/mentor-applications"), mentorApplicationSchema, {
      method: "POST",
      body: formData,
    });
  },
};

export const adminApi = {
  reports(): Promise<ApiEnvelope<unknown>> {
    return requestEnvelope(buildUrl("/admin/reports"), z.unknown());
  },
  mentors(params?: QueryParams): Promise<ApiEnvelope<User[]>> {
    return requestEnvelope(buildUrl("/admin/mentors", params), z.array(userSchema));
  },
  mentees(params?: QueryParams): Promise<ApiEnvelope<User[]>> {
    return requestEnvelope(buildUrl("/admin/mentees", params), z.array(userSchema));
  },
  mentorApplications(params?: QueryParams): Promise<ApiEnvelope<MentorApplication[]>> {
    return requestEnvelope(
      buildUrl("/admin/mentor-applications", params),
      z.array(mentorApplicationSchema),
    );
  },
  sessions(params?: QueryParams): Promise<ApiEnvelope<Session[]>> {
    return requestEnvelope(buildUrl("/admin/sessions", params), z.array(sessionSchema));
  },
};

export const jobApplicationsApi = {
  list(): Promise<ApiEnvelope<unknown[]>> {
    return requestEnvelope(buildUrl("/applications"), z.array(z.unknown()));
  },
};

export { requestData };
