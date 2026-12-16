"use client";

import { getFieldError } from "@/lib/form-errors";

type FormFieldErrorProps = {
  fieldErrors: Record<string, string[]>;
  fieldName: string;
  id?: string;
  className?: string;
};

/**
 * Tampilkan pesan error validasi server per field.
 * Aksesibel: role="alert" + aria-describedby diarahkan ke input terkait.
 */
export default function FormFieldError({
  fieldErrors,
  fieldName,
  id,
  className = "",
}: FormFieldErrorProps) {
  const message = getFieldError(fieldErrors, fieldName);

  if (!message) {
    return null;
  }

  return (
    <p
      id={id}
      role="alert"
      aria-live="polite"
      data-field-error={fieldName}
      className={[
        "mt-1 text-xs font-medium text-red-600",
        className,
      ].join(" ")}
    >
      {message}
    </p>
  );
}
