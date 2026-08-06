"use client";

import { useId } from "react";
import type { InputHTMLAttributes } from "react";

/**
 * A labelled text input in the same pill well as <SearchInput>.
 *
 * The error is wired up rather than merely displayed: `aria-invalid` marks the
 * field and `aria-describedby` points at the message, so a screen reader hears
 * what is wrong on focus instead of just "invalid". The message keeps its space
 * even when empty — otherwise the whole form shifts down the moment one appears.
 */

interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "id" | "className"> {
  label: string;
  error?: string;
}

export function TextField({ label, error, ...props }: TextFieldProps) {
  const id = useId();
  const errorId = `${id}-error`;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-label">
        {label}
      </label>

      <div className="surface-field flex items-center px-4 py-2 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ink">
        <input
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className="text-default min-w-0 flex-1 bg-transparent outline-none placeholder:text-ink-muted"
          {...props}
        />
      </div>

      <p id={errorId} className="text-error min-h-6">
        {error ?? ""}
      </p>
    </div>
  );
}

export default TextField;
