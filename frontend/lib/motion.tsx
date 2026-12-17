"use client";

import {
  forwardRef,
  useSyncExternalStore,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from "react";
import type { JSX as ReactJSX } from "react";

/**
 * Lightweight replacement for `framer-motion`.
 *
 * Animations rely on CSS transitions/keyframes instead of a JS animation
 * runtime, so no third-party animation library ships to the browser.
 * Only the element props are forwarded; animation-only props are dropped.
 */

type AnimationProps = {
  initial?: unknown;
  animate?: unknown;
  exit?: unknown;
  transition?: unknown;
  variants?: unknown;
  whileHover?: unknown;
  whileTap?: unknown;
  whileFocus?: unknown;
  whileInView?: unknown;
  viewport?: unknown;
  layout?: unknown;
};

type MotionTag = Extract<
  keyof Omit<
    ReactJSX.IntrinsicElements,
    "webview" | "keygen" | "menuitem" | "menu" | "image" | "input"
  >,
  string
>;

type MotionComponentProps<T extends MotionTag> = ComponentPropsWithoutRef<T> &
  AnimationProps;

function stripAnimationProps<T extends MotionTag>(props: MotionComponentProps<T>) {
  const {
    initial: _initial,
    animate: _animate,
    exit: _exit,
    transition: _transition,
    variants: _variants,
    whileHover: _whileHover,
    whileTap: _whileTap,
    whileFocus: _whileFocus,
    whileInView: _whileInView,
    viewport: _viewport,
    layout: _layout,
    ...rest
  } = props;

  return rest;
}

function createMotionComponent<T extends MotionTag>(tag: T) {
  const Component = forwardRef<HTMLElement, MotionComponentProps<T>>(
    (props, ref) => {
      const Tag = tag as unknown as React.ElementType;
      const rest = stripAnimationProps(props);

      return <Tag ref={ref} {...rest} />;
    },
  );

  Component.displayName = `motion.${String(tag)}`;

  return Component;
}

const tags = [
  "div",
  "section",
  "span",
  "h1",
  "h2",
  "h3",
  "h4",
  "p",
  "button",
  "article",
  "main",
  "aside",
  "header",
  "footer",
  "nav",
  "ul",
  "ol",
  "li",
  "a",
  "form",
  "label",
  "select",
  "option",
  "textarea",
  "img",
] as const satisfies readonly MotionTag[];

export const motion = Object.fromEntries(
  tags.map((tag) => [tag, createMotionComponent(tag)]),
) as {
  [K in (typeof tags)[number]]: ReturnType<typeof createMotionComponent<K>>;
};

export function AnimatePresence({
  children,
  initial: _initial,
  mode: _mode,
  onExitComplete: _onExitComplete,
}: {
  children: ReactNode;
  initial?: unknown;
  mode?: unknown;
  onExitComplete?: unknown;
}) {
  return <>{children}</>;
}

function subscribeReducedMotion(callback: () => void) {
  if (typeof window === "undefined") {
    return () => {};
  }

  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", callback);

  return () => query.removeEventListener("change", callback);
}

function getReducedMotionSnapshot() {
  if (typeof window === "undefined") {
    return false;
  }

  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function useReducedMotion() {
  return useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    () => false,
  );
}
