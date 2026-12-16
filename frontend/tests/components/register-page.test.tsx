import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, beforeEach, vi } from "vitest";
import { http, HttpResponse } from "msw";
import { server } from "../mocks/server";
import RegisterPage from "@/app/register/page";

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    back: vi.fn(),
  }),
  usePathname: () => "/register",
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock("@/components/OptimizedImage", () => ({
  default: ({ alt, ...props }: React.ImgHTMLAttributes<HTMLImageElement>) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img alt={alt} {...props} data-testid="optimized-image" />
  ),
}));

function getForm(): HTMLFormElement {
  const form = screen.getByRole("button", { name: /daftar/i }).closest("form");
  if (!form) throw new Error("Register form not found");
  return form;
}

async function fillForm(values: {
  name?: string;
  email?: string;
  password?: string;
  passwordConfirmation?: string;
}) {
  const user = userEvent.setup();

  if (values.name) {
    await user.type(screen.getByLabelText(/full name/i), values.name);
  }
  if (values.email) {
    await user.type(screen.getByLabelText(/^email$/i), values.email);
  }
  if (values.password) {
    await user.type(screen.getByLabelText(/^password$/i), values.password);
  }
  if (values.passwordConfirmation) {
    await user.type(
      screen.getByLabelText(/confirm password/i),
      values.passwordConfirmation,
    );
  }

  return user;
}

describe("RegisterPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it("renders registration form with all fields", () => {
    render(<RegisterPage />);

    expect(screen.getByLabelText(/full name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^email$/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^password$/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/confirm password/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /daftar/i })).toBeInTheDocument();
  });

  it("shows validation error when name is empty", async () => {
    render(<RegisterPage />);

    await fillForm({
      email: "test@example.com",
      password: "password123",
      passwordConfirmation: "password123",
    });
    fireEvent.submit(getForm());

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(
        /full name is required/i,
      );
    });
  });

  it("shows validation error when email is empty", async () => {
    render(<RegisterPage />);

    await fillForm({
      name: "Test User",
      password: "password123",
      passwordConfirmation: "password123",
    });
    fireEvent.submit(getForm());

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/email is required/i);
    });
  });

  it("shows validation error when password is too short", async () => {
    render(<RegisterPage />);

    await fillForm({
      name: "Test User",
      email: "test@example.com",
      password: "short",
      passwordConfirmation: "short",
    });
    fireEvent.submit(getForm());

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(
        /at least 8 characters/i,
      );
    });
  });

  it("shows validation error when passwords do not match", async () => {
    render(<RegisterPage />);

    await fillForm({
      name: "Test User",
      email: "test@example.com",
      password: "password123",
      passwordConfirmation: "differentpass",
    });
    fireEvent.submit(getForm());

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(
        /passwords do not match/i,
      );
    });
  });

  it("registers successfully and stores mentee session", async () => {
    render(<RegisterPage />);

    await fillForm({
      name: "Test User",
      email: "test@example.com",
      password: "password123",
      passwordConfirmation: "password123",
    });
    fireEvent.submit(getForm());

    await waitFor(() => {
      expect(localStorage.getItem("user_name")).toBe("Tri Oriawan");
      expect(localStorage.getItem("user_role")).toBe("mentee");
    });
  });

  it("shows server validation error message", async () => {
    server.use(
      http.post("http://localhost:8000/api/v1/register", () =>
        HttpResponse.json(
          {
            success: false,
            message: "Validation failed.",
            errors: { email: ["Email already exists."] },
          },
          { status: 422 },
        ),
      ),
    );

    render(<RegisterPage />);

    await fillForm({
      name: "Test User",
      email: "test@example.com",
      password: "password123",
      passwordConfirmation: "password123",
    });
    fireEvent.submit(getForm());

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/email already exists/i);
    });
  });

  it("shows Laravel 422 error on the matching field", async () => {
    server.use(
      http.post("http://localhost:8000/api/v1/register", () =>
        HttpResponse.json(
          {
            success: false,
            message: "Validasi gagal.",
            errors: {
              name: ["Nama minimal 2 karakter."],
              email: ["Email sudah digunakan."],
              password_confirmation: ["Konfirmasi password tidak cocok."],
            },
          },
          { status: 422 },
        ),
      ),
    );

    render(<RegisterPage />);

    await fillForm({
      name: "Test User",
      email: "test@example.com",
      password: "password123",
      passwordConfirmation: "password123",
    });
    fireEvent.submit(getForm());

    await waitFor(() => {
      expect(
        screen.getByText("Email sudah digunakan."),
      ).toBeInTheDocument();
    });

    const nameError = screen.getByText("Nama minimal 2 karakter.");
    const emailError = screen.getByText("Email sudah digunakan.");
    const confirmationError = screen.getByText(
      "Konfirmasi password tidak cocok.",
    );

    expect(nameError).toHaveAttribute("data-field-error", "name");
    expect(emailError).toHaveAttribute("data-field-error", "email");
    expect(confirmationError).toHaveAttribute(
      "data-field-error",
      "password_confirmation",
    );

    expect(screen.getByLabelText(/full name/i)).toHaveAttribute(
      "aria-invalid",
      "true",
    );
    expect(screen.getByLabelText(/^email$/i)).toHaveAttribute(
      "aria-invalid",
      "true",
    );
    expect(screen.getByLabelText(/confirm password/i)).toHaveAttribute(
      "aria-invalid",
      "true",
    );
  });

  it("shows error message on network failure", async () => {
    server.use(
      http.post("http://localhost:8000/api/v1/register", () => {
        return HttpResponse.error();
      }),
    );

    render(<RegisterPage />);

    await fillForm({
      name: "Test User",
      email: "test@example.com",
      password: "password123",
      passwordConfirmation: "password123",
    });
    fireEvent.submit(getForm());

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/fetch/i);
    });
  });
});
