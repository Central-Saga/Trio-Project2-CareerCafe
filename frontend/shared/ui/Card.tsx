import type { HTMLAttributes } from "react";

type CardProps = HTMLAttributes<HTMLDivElement> & {
  variant?: "default" | "outlined" | "elevated";
};

const variantClasses: Record<NonNullable<CardProps["variant"]>, string> = {
  default: "bg-white border border-slate-200",
  outlined: "bg-white border-2 border-slate-200",
  elevated: "bg-white shadow-md",
};

export default function Card({
  variant = "default",
  className = "",
  children,
  ...props
}: CardProps) {
  return (
    <div
      {...props}
      className={[
        "rounded-xl",
        variantClasses[variant],
        className,
      ].join(" ")}
    >
      {children}
    </div>
  );
}
