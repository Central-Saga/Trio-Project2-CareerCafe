import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import FormFieldError from "@/components/FormFieldError";

describe("FormFieldError", () => {
  it("renders message for field with error", () => {
    render(
      <FormFieldError
        fieldErrors={{ email: ["Email invalid."] }}
        fieldName="email"
        id="email-error"
      />,
    );

    const alert = screen.getByRole("alert");

    expect(alert).toHaveTextContent("Email invalid.");
    expect(alert).toHaveAttribute("id", "email-error");
    expect(alert).toHaveAttribute("data-field-error", "email");
  });

  it("renders nothing when field has no error", () => {
    const { container } = render(
      <FormFieldError fieldErrors={{}} fieldName="email" />,
    );

    expect(container).toBeEmptyDOMElement();
  });

  it("renders nothing when field error list is empty", () => {
    const { container } = render(
      <FormFieldError fieldErrors={{ email: [] }} fieldName="email" />,
    );

    expect(container).toBeEmptyDOMElement();
  });

  it("applies custom class name", () => {
    render(
      <FormFieldError
        fieldErrors={{ email: ["Email invalid."] }}
        fieldName="email"
        className="mt-3"
      />,
    );

    expect(screen.getByRole("alert")).toHaveClass("mt-3");
  });
});
