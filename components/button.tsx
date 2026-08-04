import Link from "next/link";
import type { ButtonHTMLAttributes, ComponentProps, ReactNode } from "react";

/**
 * Shared button.
 *
 * No "use client" on purpose — it renders a plain <button>, so it works inside
 * Server Components (e.g. wrapped in a form action) and Client Components alike.
 * A parent that needs onClick has to be a Client Component itself.
 */

type ButtonVariant = "primary" | "secondary" | "ghost";
type ButtonSize = "sm" | "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 rounded-full transition duration-150 " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink " +
  "disabled:pointer-events-none disabled:opacity-50";

/** The sticker press: hard offset shadow that shrinks as the button goes down. */
const raised =
  "border-2 border-ink shadow-[0_4px_0_0_var(--color-ink)] " +
  "hover:-translate-y-0.5 hover:shadow-[0_6px_0_0_var(--color-ink)] " +
  "active:translate-y-0.5 active:shadow-[0_2px_0_0_var(--color-ink)]";

const variants: Record<ButtonVariant, string> = {
  /** The call to action: rose fill outlined in ink, reads as a distinct object
      on the primary -> secondary background (~6.9:1 for the ink label). */
  primary: `text-label bg-action-from ${raised}`,
  /** Quieter companion for the primary — a frosted chip on the gradient. */
  secondary: `text-label bg-white/80 backdrop-blur-sm ${raised}`,
  /** Lowest emphasis — no fill until hover. */
  ghost: "text-label ring-1 ring-ink/20 hover:bg-white/40 active:bg-white/25",
};

const sizes: Record<ButtonSize, string> = {
  sm: "px-3.5 py-1.5",
  md: "px-5 py-2.5",
  lg: "px-8 py-3.5",
};

interface ButtonStyleProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
}

/** Shared by <Button> and <ButtonLink> so the two never drift apart. */
export function buttonClassName({ variant = "primary", size = "md", className = "" }: ButtonStyleProps = {}) {
  return `${base} ${variants[variant]} ${sizes[size]} ${className}`;
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: ReactNode;
}

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  type = "button",
  children,
  ...props
}: ButtonProps) {
  return (
    <button type={type} className={buttonClassName({ variant, size, className })} {...props}>
      {children}
    </button>
  );
}

/** A link that looks like a button — for navigation, where <button> is wrong. */
export function ButtonLink({
  variant = "primary",
  size = "md",
  className = "",
  ...props
}: ComponentProps<typeof Link> & ButtonStyleProps) {
  return <Link className={buttonClassName({ variant, size, className })} {...props} />;
}

export default Button;
