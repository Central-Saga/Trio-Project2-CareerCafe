"use client";

import { API_BASE_URL, apiFetch } from "@/lib/api";
import FormFieldError from "@/components/FormFieldError";
import {
  extractMessage,
  flattenFieldErrors,
  normalizeFieldErrors,
} from "@/lib/form-errors";
import {
  useEffect,
  useState,
  type ChangeEvent,
  type FormEvent,
  type ReactNode,
} from "react";
import { useParams, useRouter } from "next/navigation";


type Job = {
  id: number;
  title: string;
  company: string;
  location: string;
  type: string;
  salary: string | null;
};

type FormState = {
  full_name: string;
  email: string;
  phone: string;
  cover_letter: string;
  portfolio_url: string;
};

const MAX_CV_SIZE = 5 * 1024 * 1024;

function Reveal({
  children,
  delay = 0,
}: {
  children: ReactNode;
  delay?: number;
}) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setVisible(true);
    }, delay);

    return () => {
      window.clearTimeout(timer);
    };
  }, [delay]);

  return (
    <div
      style={{
        transitionDelay: `${delay}ms`,
      }}
      className={[
        "transform-gpu transition-all duration-700 ease-out",
        visible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0",
      ].join(" ")}
    >
      {children}
    </div>
  );
}

export default function JobApplyPage() {
  const router = useRouter();
  const params = useParams();

  const jobId =
    typeof params?.id === "string"
      ? params.id
      : Array.isArray(params?.id)
        ? (params.id[0] ?? "")
        : "";

  const [job, setJob] = useState<Job | null>(null);

  const [form, setForm] = useState<FormState>({
    full_name: "",
    email: "",
    phone: "",
    cover_letter: "",
    portfolio_url: "",
  });

  const [cvFile, setCvFile] = useState<File | null>(null);

  const [loadingJob, setLoadingJob] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  /* =======================================================
     LOAD JOB + USER
  ======================================================= */

  useEffect(() => {
    let cancelled = false;

    const loadData = async () => {
      setLoadingJob(true);
      setError("");

      try {
/* =================================================
           Ambil detail job
        ================================================= */

        const jobResponse = await apiFetch(`${API_BASE_URL}/jobs/${jobId}`, {
          method: "GET",
          headers: {
            Accept: "application/json",
          },
          cache: "no-store",
        });

        const jobData = await jobResponse.json();

        if (!jobResponse.ok || !jobData?.success) {
          throw new Error(jobData?.message ?? "Failed to load job data.");
        }

        if (!jobData?.data) {
          throw new Error("Job data is unavailable.");
        }

        if (!cancelled) {
          setJob(jobData.data);
        }

/* =================================================
           Ambil user yang sedang login
        ================================================= */

        const meResponse = await apiFetch(`${API_BASE_URL}/me`, {
          method: "GET",
          headers: {
            Accept: "application/json",
          },
          cache: "no-store",
        });

        if (meResponse.ok) {
          const meData = await meResponse.json().catch(() => null);

          const user =
            meData?.data?.user ?? meData?.data ?? meData?.user ?? null;

          if (!cancelled && user && typeof user === "object") {
            const userRecord = user as Record<string, unknown>;
            const name = typeof userRecord.name === "string" ? userRecord.name : "";
            const email = typeof userRecord.email === "string" ? userRecord.email : "";

            setForm((current) => ({
              ...current,
              full_name: name || current.full_name,
              email: email || current.email,
            }));
          }
        }
      } catch (loadError) {
        if (cancelled) {
          return;
        }

        console.error("Load apply page error:", loadError);

        setError(
          loadError instanceof Error
            ? loadError.message
            : "An error occurred while loading the page.",
        );
      } finally {
        if (!cancelled) {
          setLoadingJob(false);
        }
}
    };

    if (jobId) {
      loadData();
    }

    return () => {
      cancelled = true;
    };
  }, [jobId, router]);

  /* =======================================================
     FORM CHANGE
  ======================================================= */

  const handleChange = (field: keyof FormState, value: string) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));

    setFieldErrors((current) => {
      if (!current[field]) {
        return current;
      }

      const next = { ...current };

      delete next[field];

      return next;
    });
  };

  /* =======================================================
     CV CHANGE
  ======================================================= */

  const handleCvChange = (event: ChangeEvent<HTMLInputElement>) => {
    setError("");

    setFieldErrors((current) => {
      const next = { ...current };
      delete next.cv;
      return next;
    });

    const file = event.target.files?.[0];

    if (!file) {
      setCvFile(null);
      return;
    }

    const isPdf =
      file.type === "application/pdf" ||
      file.name.toLowerCase().endsWith(".pdf");

    if (!isPdf) {
      event.target.value = "";
      setCvFile(null);
      setError("Only PDF files are allowed for the resume.");
      return;
    }

    if (file.size > MAX_CV_SIZE) {
      event.target.value = "";
      setCvFile(null);
      setError("The maximum resume size is 5 MB.");
      return;
    }

    setCvFile(file);
  };

  /* =======================================================
     REMOVE CV
  ======================================================= */

  const removeCv = () => {
    setCvFile(null);

    const input = document.getElementById("cv") as HTMLInputElement | null;

    if (input) {
      input.value = "";
    }

    setError("");
  };

  /* =======================================================
     CLOSE SUCCESS MODAL
  ======================================================= */

  const handleCloseSuccess = () => {
    router.push("/jobs");
  };

  /* =======================================================
     SUBMIT APPLICATION
  ======================================================= */

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
setError("");
if (!cvFile) {
      setError("Please upload your resume first.");
      return;
    }

if (cvFile.size > MAX_CV_SIZE) {
      setError("Ukuran CV maksimal 5 MB.");
      return;
    }

    setSubmitting(true);

    try {
      /* =================================================
         FormData untuk mengirim file CV
      ================================================= */

      const formData = new FormData();

      formData.append("full_name", form.full_name.trim());

      formData.append("email", form.email.trim());

      if (form.phone.trim()) {
        formData.append("phone", form.phone.trim());
      }

      formData.append("cv", cvFile);

      if (form.cover_letter.trim()) {
        formData.append("cover_letter", form.cover_letter.trim());
      }

      if (form.portfolio_url.trim()) {
        formData.append("portfolio_url", form.portfolio_url.trim());
      }

      /* =================================================
         Kirim ke Laravel
      ================================================= */

      if (!job) {
        throw new Error("Job details are not available.");
      }

      const response = await apiFetch(`${API_BASE_URL}/jobs/${job.id}/apply`, {
        method: "POST",
        headers: {
          Accept: "application/json",
        },
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 401) {
router.push("/login");
          return;
        }

        const normalized = normalizeFieldErrors(data);
        const messages = flattenFieldErrors(normalized);

        setFieldErrors(normalized);

        if (response.status === 422 && messages.length > 0) {
          setError("");
        } else {
          throw new Error(
            extractMessage(data, "Failed to submit the application."),
          );
        }

        return;
      }

      /* =================================================
         BERHASIL
      ================================================= */

      setSuccess(true);
    } catch (submitError) {
      console.error("Submit application error:", submitError);

      setError(
        submitError instanceof Error
          ? submitError.message
          : "An error occurred while submitting the application.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  /* =======================================================
     LOADING
  ======================================================= */

  if (loadingJob) {
    return (
      <div className="min-h-screen bg-[#FCFBF8] font-sans text-[#2C1E16]">
        <main className="mx-auto max-w-4xl px-6 pb-20 pt-10" id="main-content">
          <div className="h-5 w-48 animate-pulse rounded bg-gray-200" />

          <div className="mt-7 rounded-[30px] border border-gray-100 bg-white p-7 shadow-sm sm:p-8">
            <div className="h-5 w-28 animate-pulse rounded bg-gray-100" />

            <div className="mt-5 h-10 w-2/3 animate-pulse rounded bg-gray-100" />

            <div className="mt-3 h-5 w-40 animate-pulse rounded bg-gray-100" />
          </div>

          <div className="mt-6 rounded-[30px] border border-gray-100 bg-white p-7 shadow-sm sm:p-8">
            <div className="h-8 w-56 animate-pulse rounded bg-gray-100" />

            <div className="mt-8 space-y-5">
              <div className="h-14 animate-pulse rounded-xl bg-gray-100" />
              <div className="h-14 animate-pulse rounded-xl bg-gray-100" />
              <div className="h-14 animate-pulse rounded-xl bg-gray-100" />
              <div className="h-36 animate-pulse rounded-xl bg-gray-100" />
            </div>
          </div>
        </main>
      </div>
    );
  }

  /* =======================================================
     ERROR / JOB NOT FOUND
  ======================================================= */

  if (!job) {
    return (
      <div className="min-h-screen bg-[#FCFBF8] font-sans text-[#2C1E16]">
        <main className="mx-auto max-w-3xl px-6 py-12 md:py-16" id="main-content">
          <div className="rounded-[30px] border border-red-100 bg-white p-8 text-center shadow-sm">
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-red-700">
              Job unavailable
            </p>
            <h1 className="mt-4 text-3xl font-extrabold text-[#2C1E16]">
              This job could not be loaded.
            </h1>
            <button
              type="button"
              onClick={() => router.push("/jobs")}
              className="mt-6 cursor-pointer rounded-full bg-[#1E3F20] px-5 py-3 text-sm font-bold text-white"
            >
              Back to jobs
            </button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FCFBF8] font-sans text-[#2C1E16]">
      {/* ===================================================
          NAVBAR
      ==================================================== */}

      <nav
        aria-label="Navigasi halaman lamaran"
        className="sticky top-0 z-50 flex items-center justify-between border-b border-gray-100 bg-white px-6 py-4 md:px-8"
      >
        <button
          type="button"
          onClick={() => router.push("/")}
          className="cursor-pointer border-none bg-transparent text-xl font-extrabold tracking-tight text-[#1E3F20]"
        >
          Career Cafe
        </button>

        <div className="hidden items-center gap-8 text-sm font-semibold text-gray-600 md:flex">
          <button
            type="button"
            onClick={() => router.push("/")}
            className="cursor-pointer border-none bg-transparent transition-colors hover:text-[#1E3F20]"
          >
            Home
          </button>

          <button
            type="button"
            onClick={() => router.push("/jobs")}
            className="cursor-pointer border-none bg-transparent font-bold text-[#1E3F20]"
          >
            Jobs
          </button>

          <button
            type="button"
            onClick={() => router.push("/mentors")}
            className="cursor-pointer border-none bg-transparent transition-colors hover:text-[#1E3F20]"
          >
            Mentor
          </button>

          <button
            type="button"
            onClick={() => router.push("/community")}
            className="cursor-pointer border-none bg-transparent transition-colors hover:text-[#1E3F20]"
          >
            Community
          </button>

          <button
            type="button"
            onClick={() => router.push("/schedule")}
            className="cursor-pointer border-none bg-transparent transition-colors hover:text-[#1E3F20]"
          >
            Schedule
          </button>
        </div>

        <div className="rounded-full border border-gray-200 bg-gray-50 p-1">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1E3F20] text-xs font-bold text-white">
              {form.full_name ? form.full_name.charAt(0).toUpperCase() : "P"}
            </div>

            <button
              type="button"
              onClick={async () => {
                try {
                  const response = await apiFetch(`${API_BASE_URL}/logout`, {
                    method: "POST",
                    headers: {
                      Accept: "application/json",
                    },
                  });

                  if (!response.ok) {
                    throw new Error("Server gagal mengakhiri sesi.");
                  }

                  localStorage.removeItem("user_name");
                  localStorage.removeItem("user_role");
                  router.push("/login");
                } catch (logoutError) {
                  setError(
                    logoutError instanceof Error
                      ? logoutError.message
                      : "Gagal logout. Periksa koneksi internet dan coba lagi.",
                  );
                }
              }}
              className="cursor-pointer border-none bg-transparent px-3 text-xs font-bold text-red-600 transition-colors hover:text-red-700"
            >
              Log Out
            </button>
          </div>
        </div>
      </nav>

      {/* ===================================================
          CONTENT
      ==================================================== */}

      <main className="mx-auto max-w-3xl px-6 py-10 md:py-14" id="main-content">
        {/* BACK */}
        <Reveal>
          <button
            type="button"
            onClick={() => router.push(`/jobs/${job.id}`)}
            className="cursor-pointer border-none bg-transparent text-sm font-bold text-gray-500 transition-colors hover:text-[#1E3F20]"
          >
            ← Back to Job Details
          </button>
        </Reveal>

        {/* JOB SUMMARY */}
        <Reveal delay={80}>
          <section className="mt-6 rounded-[30px] border border-gray-100 bg-white p-7 shadow-sm md:p-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <span className="inline-flex rounded-full border border-[#1E3F20]/10 bg-[#E8F0E8] px-3 py-1 text-[10px] font-extrabold text-[#1E3F20]">
                  {job.type}
                </span>

                <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[#2C1E16] sm:text-4xl">
                  Apply for This Job
                </h1>

                <p className="mt-2 text-xl font-extrabold text-[#1E3F20]">
                  {job.title}
                </p>

                <p className="mt-1 text-sm font-semibold text-gray-600">
                  {job.company}
                </p>

                <p className="mt-1 text-sm text-gray-500">{job.location}</p>
              </div>

              <div className="rounded-2xl border border-[#E8E1D8] bg-[#FCFBF8] px-5 py-4 sm:min-w-[170px]">
                <p className="text-xs text-gray-500">Estimated Salary</p>

                <p className="mt-1 font-extrabold text-[#1E3F20]">
                  {job.salary || "Negotiable"}
                </p>
              </div>
            </div>
          </section>
        </Reveal>

        {/* APPLICATION FORM */}
        <Reveal delay={160}>
          <section className="mt-6 rounded-[30px] border border-gray-100 bg-white p-7 shadow-sm md:p-8">
            <div className="mb-7">
              <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#8A6A47]">
                Application Form
              </p>

              <h2 className="mt-2 text-2xl font-extrabold text-[#2C1E16]">
                Complete Your Application
              </h2>

              <p className="mt-2 text-sm leading-relaxed text-gray-500">
                Enter your information and upload your latest resume before
                submitting your application.
              </p>
            </div>

            {/* ERROR */}
            {error && (
              <div
                role="alert"
                aria-live="assertive" className="mb-5 rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-medium leading-relaxed text-red-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* NAMA */}
              <div>
                <label
                  htmlFor="full_name"
                  className="mb-2 block text-sm font-bold text-[#2C1E16]"
                >
                  Full Name
                  <span className="ml-1 text-red-700">*</span>
                </label>

                <input
                  id="full_name"
                  type="text"
                  value={form.full_name}
                  onChange={(event) =>
                    handleChange("full_name", event.target.value)
                  }
                  placeholder="Enter your full name"
                  required
                  aria-invalid={fieldErrors.full_name ? "true" : undefined}
                  aria-describedby={
                    fieldErrors.full_name ? "full_name-error" : undefined
                  }
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3.5 text-sm outline-none transition-all placeholder:text-gray-600 focus:border-[#1E3F20]/40 focus:ring-2 focus:ring-[#1E3F20]/10"
                />

                <FormFieldError
                  fieldErrors={fieldErrors}
                  fieldName="full_name"
                  id="full_name-error"
                />
              </div>

              {/* EMAIL */}
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-bold text-[#2C1E16]"
                >
                  Email
                  <span className="ml-1 text-red-700">*</span>
                </label>

                <input
                  id="email"
                  type="email"
                  value={form.email}
                  onChange={(event) =>
                    handleChange("email", event.target.value)
                  }
                  placeholder="name@example.com"
                  required
                  aria-invalid={fieldErrors.email ? "true" : undefined}
                  aria-describedby={
                    fieldErrors.email ? "email-error" : undefined
                  }
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3.5 text-sm outline-none transition-all placeholder:text-gray-600 focus:border-[#1E3F20]/40 focus:ring-2 focus:ring-[#1E3F20]/10"
                />

                <FormFieldError
                  fieldErrors={fieldErrors}
                  fieldName="email"
                  id="email-error"
                />
              </div>

              {/* PHONE */}
              <div>
                <label
                  htmlFor="phone"
                  className="mb-2 block text-sm font-bold text-[#2C1E16]"
                >
                  Phone Number
                </label>

                <input
                  id="phone"
                  type="tel"
                  value={form.phone}
                  onChange={(event) =>
                    handleChange("phone", event.target.value)
                  }
                  placeholder="081234567890"
                  aria-invalid={fieldErrors.phone ? "true" : undefined}
                  aria-describedby={
                    fieldErrors.phone ? "phone-error" : undefined
                  }
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3.5 text-sm outline-none transition-all placeholder:text-gray-600 focus:border-[#1E3F20]/40 focus:ring-2 focus:ring-[#1E3F20]/10"
                />

                <FormFieldError
                  fieldErrors={fieldErrors}
                  fieldName="phone"
                  id="phone-error"
                />
              </div>

              {/* CV */}
              <div>
                <label
                  htmlFor="cv"
                  className="mb-2 block text-sm font-bold text-[#2C1E16]"
                >
                  CV / Resume
                  <span className="ml-1 text-red-700">*</span>
                </label>

                {!cvFile ? (
                  <label
                    htmlFor="cv"
                    className="group flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#1E3F20]/15 bg-[#FCFBF8] px-5 py-9 text-center transition-all duration-300 hover:border-[#1E3F20]/30 hover:bg-[#E8F0E8]/40"
                  >
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E8F0E8] text-2xl text-[#1E3F20] transition-transform duration-300 group-hover:-translate-y-1">
                      ↑
                    </div>

                    <p className="mt-4 text-sm font-extrabold text-[#2C1E16]">
                      Upload Your Resume
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                      Click to select a PDF file
                    </p>

                    <p className="mt-3 text-[10px] font-semibold text-gray-600">
                      PDF • max 5 MB
                    </p>

                    <input
                      id="cv"
                      name="cv"
                      type="file"
                      accept=".pdf,application/pdf"
                      onChange={handleCvChange}
                      className="hidden"
                    />
                  </label>
                ) : (
                  <div className="rounded-2xl border border-[#1E3F20]/10 bg-[#FCFBF8] p-4">
                    <div className="flex items-center gap-4">
                      <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-red-50 text-sm font-extrabold text-red-600">
                        PDF
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-[#2C1E16]">
                          {cvFile.name}
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                          {(cvFile.size / 1024 / 1024).toFixed(2)} MB
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={removeCv}
                        className="cursor-pointer rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-bold text-red-600 transition-all hover:bg-red-50"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                )}

                <p className="mt-2 text-[10px] leading-5 text-gray-600">
                  Your resume will be saved with your application and used
                  during the selection process.
                </p>

                <FormFieldError
                  fieldErrors={fieldErrors}
                  fieldName="cv"
                  id="cv-error"
                />
              </div>

              {/* PORTFOLIO */}
              <div>
                <label
                  htmlFor="portfolio_url"
                  className="mb-2 block text-sm font-bold text-[#2C1E16]"
                >
                  Portfolio
                  <span className="ml-1 font-normal text-gray-600">
                    (optional)
                  </span>
                </label>

                <input
                  id="portfolio_url"
                  type="url"
                  value={form.portfolio_url}
                  onChange={(event) =>
                    handleChange("portfolio_url", event.target.value)
                  }
                  placeholder="https://github.com/username"
                  aria-invalid={
                    fieldErrors.portfolio_url ? "true" : undefined
                  }
                  aria-describedby={
                    fieldErrors.portfolio_url
                      ? "portfolio_url-error"
                      : undefined
                  }
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3.5 text-sm outline-none transition-all placeholder:text-gray-600 focus:border-[#1E3F20]/40 focus:ring-2 focus:ring-[#1E3F20]/10"
                />

                <FormFieldError
                  fieldErrors={fieldErrors}
                  fieldName="portfolio_url"
                  id="portfolio_url-error"
                />
              </div>

              {/* COVER LETTER */}
              <div>
                <label
                  htmlFor="cover_letter"
                  className="mb-2 block text-sm font-bold text-[#2C1E16]"
                >
                  Cover Letter
                  <span className="ml-1 font-normal text-gray-600">
                    (optional)
                  </span>
                </label>

                <textarea
                  id="cover_letter"
                  value={form.cover_letter}
                  onChange={(event) =>
                    handleChange("cover_letter", event.target.value)
                  }
                  placeholder="Briefly explain why you are interested in this role..."
                  rows={7}
                  aria-invalid={
                    fieldErrors.cover_letter ? "true" : undefined
                  }
                  aria-describedby={
                    fieldErrors.cover_letter
                      ? "cover_letter-error"
                      : undefined
                  }
                  className="w-full resize-none rounded-xl border border-gray-200 bg-white px-4 py-3.5 text-sm leading-relaxed outline-none transition-all placeholder:text-gray-600 focus:border-[#1E3F20]/40 focus:ring-2 focus:ring-[#1E3F20]/10"
                />

                <FormFieldError
                  fieldErrors={fieldErrors}
                  fieldName="cover_letter"
                  id="cover_letter-error"
                />
              </div>

              {/* INFO */}
              <div className="rounded-2xl border border-[#1E3F20]/10 bg-[#1E3F20]/5 px-4 py-4">
                <div className="flex gap-3">
                  <div className="mt-0.5 flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-[#1E3F20] text-xs font-bold text-white">
                    i
                  </div>

                  <div>
                    <p className="text-sm font-bold text-[#1E3F20]">
                      Please Note
                    </p>

                    <p className="mt-1 text-xs leading-relaxed text-gray-600">
                      Your resume must be a PDF no larger than 5 MB. Make sure
                      you upload your most recent resume.
                    </p>
                  </div>
                </div>
              </div>

              {/* BUTTON */}
              <div className="flex flex-col gap-3 pt-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => router.push(`/jobs/${job.id}`)}
                  disabled={submitting}
                  className="order-2 w-full cursor-pointer rounded-xl border border-gray-200 bg-white px-6 py-3.5 text-sm font-bold text-[#2C1E16] transition-all hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60 sm:order-1 sm:w-auto"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={submitting || Boolean(success)}
                  className="order-1 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#1E3F20] px-7 py-3.5 text-sm font-bold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-[#152e17] hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60 sm:order-2 sm:ml-auto sm:w-auto"
                >
                  {submitting
                    ? "Submitting Application..."
                    : success
                      ? "Application Submitted ✓"
                      : "Submit Application →"}
                </button>
              </div>
            </form>
          </section>
        </Reveal>
      </main>

      {/* ===================================================
          SUCCESS MODAL
      ==================================================== */}

      {success && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#2C1E16]/40 px-6 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="application-success-title"
        >
          <div className="w-full max-w-md animate-[modalIn_0.35s_ease-out] rounded-[30px] border border-white/80 bg-white p-7 text-center shadow-[0_25px_80px_rgba(44,30,22,0.22)] sm:p-9">
            {/* SUCCESS ICON */}
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#E8F0E8]">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#1E3F20] text-3xl font-bold text-white shadow-lg">
                ✓
              </div>
            </div>

            {/* TITLE */}
            <h2 id="application-success-title" className="mt-6 text-2xl font-extrabold tracking-tight text-[#2C1E16]">
              Application Submitted!
            </h2>

            {/* DESCRIPTION */}
            <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-gray-500">
              Your application for the role{" "}
              <span className="font-bold text-[#2C1E16]">{job.title}</span> di{" "}
              <span className="font-bold text-[#1E3F20]">{job.company}</span>{" "}
              has been submitted successfully.
            </p>

            {/* STATUS */}
            <div className="mx-auto mt-6 flex w-fit items-center gap-2 rounded-full border border-amber-100 bg-amber-50 px-4 py-2 text-xs font-bold text-amber-700">
              <span className="h-2 w-2 rounded-full bg-amber-500" />
              Status: Pending
            </div>

            {/* INFO */}
            <p className="mt-4 text-xs leading-5 text-gray-600">
              Your application is awaiting the next step. You can track its
              progress on the My Applications page.
            </p>

            {/* BUTTON */}
            <button
              type="button"
              onClick={handleCloseSuccess}
              className="mt-7 w-full cursor-pointer rounded-xl bg-[#1E3F20] px-6 py-3.5 text-sm font-bold text-white shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#152e17] hover:shadow-lg"
            >
              Back to Jobs →
            </button>
          </div>
        </div>
      )}

      {/* ===================================================
          MODAL ANIMATION
      ==================================================== */}

      <style jsx>{`
        @keyframes modalIn {
          from {
            opacity: 0;
            transform: translateY(18px) scale(0.96);
          }

          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
      `}</style>
    </div>
  );
}
