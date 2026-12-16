import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  describe,
  it,
  expect,
  beforeEach,
  afterEach,
  vi,
} from "vitest";
import { http, HttpResponse } from "msw";
import { server } from "../mocks/server";
import LoginPage from "@/app/login/page";

const { pushMock } = vi.hoisted(() => ({ pushMock: vi.fn() }));

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: pushMock,
    replace: vi.fn(),
    back: vi.fn(),
  }),
  usePathname: () => "/login",
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock("@/components/OptimizedImage", () => ({
  default: ({ alt, ...props }: React.ImgHTMLAttributes<HTMLImageElement>) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img alt={alt} {...props} data-testid="optimized-image" />
  ),
}));

describe("LoginPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("renders login form with email and password fields", () => {
    render(<LoginPage />);

    expect(screen.getByLabelText(/email or phone/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /masuk/i })).toBeInTheDocument();
  });

  it("logs in successfully and redirects mentee to home", async () => {
    const user = userEvent.setup();
    render(<LoginPage />);

    await user.type(screen.getByLabelText(/email or phone/i), "trioriawan@example.com");
    await user.type(screen.getByLabelText(/password/i), "password123");
    await user.click(screen.getByRole("button", { name: /masuk/i }));

    await waitFor(() => {
      expect(localStorage.getItem("user_name")).toBe("Tri Oriawan");
      expect(localStorage.getItem("user_role")).toBe("mentee");
    });
  });

  it("logs in admin and redirects to admin dashboard", async () => {
    const user = userEvent.setup();
    render(<LoginPage />);

    await user.type(screen.getByLabelText(/email or phone/i), "admin@careercafe.test");
    await user.type(screen.getByLabelText(/password/i), "password123");
    await user.click(screen.getByRole("button", { name: /masuk/i }));

    await waitFor(() => {
      expect(localStorage.getItem("user_role")).toBe("admin");
    });
  });

  it("shows error message on invalid credentials", async () => {
    const user = userEvent.setup();
    render(<LoginPage />);

    await user.type(screen.getByLabelText(/email or phone/i), "wrong@example.com");
    await user.type(screen.getByLabelText(/password/i), "wrongpass");
    await user.click(screen.getByRole("button", { name: /masuk/i }));

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/incorrect/i);
    });
  });

  it("shows Laravel 422 error on the matching field", async () => {
    server.use(
      http.post("http://localhost:8000/api/v1/login", () =>
        HttpResponse.json(
          {
            success: false,
            message: "Validasi gagal.",
            errors: {
              email: ["Format email tidak valid."],
              password: ["Password minimal 8 karakter."],
            },
          },
          { status: 422 },
        ),
      ),
    );

    const user = userEvent.setup();
    render(<LoginPage />);

    await user.type(
      screen.getByLabelText(/email or phone/i),
      "bad-email@example.com",
    );
    await user.type(screen.getByLabelText(/password/i), "short");
    await user.click(screen.getByRole("button", { name: /masuk/i }));

    await waitFor(() => {
      expect(
        screen.getByText("Format email tidak valid."),
      ).toBeInTheDocument();
    });

    const emailError = screen.getByText("Format email tidak valid.");
    const passwordError = screen.getByText("Password minimal 8 karakter.");

    expect(emailError).toHaveAttribute("data-field-error", "email");
    expect(passwordError).toHaveAttribute("data-field-error", "password");
    expect(screen.getByLabelText(/email or phone/i)).toHaveAttribute(
      "aria-invalid",
      "true",
    );
    expect(screen.getByLabelText(/password/i)).toHaveAttribute(
      "aria-invalid",
      "true",
    );
  });

  it("shows error message on network failure", async () => {
    server.use(
      http.post("http://localhost:8000/api/v1/login", () => {
        return HttpResponse.error();
      }),
    );

    const user = userEvent.setup();
    render(<LoginPage />);

    await user.type(screen.getByLabelText(/email or phone/i), "network@example.com");
    await user.type(screen.getByLabelText(/password/i), "password123");
    await user.click(screen.getByRole("button", { name: /masuk/i }));

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/fetch/i);
    });
  });

  it("redirects mentee to home", async () => {
    const user = userEvent.setup();
    render(<LoginPage />);

    await user.type(screen.getByLabelText(/email or phone/i), "trioriawan@example.com");
    await user.type(screen.getByLabelText(/password/i), "password123");
    await user.click(screen.getByRole("button", { name: /masuk/i }));

    await waitFor(() => {
      expect(pushMock).toHaveBeenCalledWith("/");
    });
  });

  it("redirects admin to admin dashboard", async () => {
    const user = userEvent.setup();
    render(<LoginPage />);

    await user.type(screen.getByLabelText(/email or phone/i), "admin@careercafe.test");
    await user.type(screen.getByLabelText(/password/i), "password123");
    await user.click(screen.getByRole("button", { name: /masuk/i }));

    await waitFor(() => {
      expect(pushMock).toHaveBeenCalledWith("/admin/dashboard");
    });
  });

  it("redirects mentor to mentor dashboard", async () => {
    const user = userEvent.setup();
    render(<LoginPage />);

    await user.type(screen.getByLabelText(/email or phone/i), "mentor@example.com");
    await user.type(screen.getByLabelText(/password/i), "password123");
    await user.click(screen.getByRole("button", { name: /masuk/i }));

    await waitFor(() => {
      expect(pushMock).toHaveBeenCalledWith("/mentor/dashboard");
    });
  });

  it("shows fallback message when thrown value is not an Error", async () => {
    const originalFetch = globalThis.fetch;
    vi.stubGlobal(
      "fetch",
      vi.fn((input: RequestInfo | URL, init?: RequestInit) => {
        const url =
          typeof input === "string"
            ? input
            : input instanceof URL
              ? input.toString()
              : input.url;

        if (url.endsWith("/api/v1/login")) {
          return Promise.reject("network down");
        }

        return originalFetch(input, init);
      }),
    );

    const user = userEvent.setup();
    render(<LoginPage />);

    await user.type(screen.getByLabelText(/email or phone/i), "mentor@example.com");
    await user.type(screen.getByLabelText(/password/i), "password123");
    await user.click(screen.getByRole("button", { name: /masuk/i }));

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(
        /an error occurred while logging in/i,
      );
    });
  });
});
