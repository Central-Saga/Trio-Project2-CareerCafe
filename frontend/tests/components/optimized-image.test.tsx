import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import OptimizedImage from "@/components/OptimizedImage";

vi.mock("next/image", () => ({
  default: ({
    src,
    alt,
    onError,
    ...props
  }: {
    src: string;
    alt: string;
    onError?: (event: React.SyntheticEvent<HTMLImageElement>) => void;
  }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} onError={onError} {...props} />
  ),
}));

describe("OptimizedImage", () => {
  it("renders provided source and alt text", () => {
    render(<OptimizedImage src="/photo.png" alt="Profile photo" width={100} />);

    const image = screen.getByAltText("Profile photo");
    expect(image).toHaveAttribute("src", "/photo.png");
  });

  it("falls back to default image when src missing", () => {
    render(<OptimizedImage alt="Logo" />);

    expect(screen.getByAltText("Logo")).toHaveAttribute(
      "src",
      "/image/logo.png",
    );
  });

  it("uses custom fallback source when provided", () => {
    render(<OptimizedImage alt="Logo" fallbackSrc="/fallback.png" />);

    expect(screen.getByAltText("Logo")).toHaveAttribute("src", "/fallback.png");
  });

  it("switches to fallback source after load error", () => {
    render(<OptimizedImage src="/broken.png" alt="Broken" />);

    const image = screen.getByAltText("Broken");
    fireEvent.error(image);

    expect(image).toHaveAttribute("src", "/image/logo.png");
  });

  it("calls onError when fallback source itself fails", () => {
    const onError = vi.fn();
    render(<OptimizedImage src="/broken.png" alt="Broken" onError={onError} />);

    const image = screen.getByAltText("Broken");
    fireEvent.error(image);
    fireEvent.error(image);

    expect(onError).toHaveBeenCalled();
  });
});
