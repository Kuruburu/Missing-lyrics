"use client";

/**
 * Two-or-more-way switch styled as a pill track with a raised chip on the
 * active option. Used both for the library's bundles/songs switch and for the
 * info board's tabs so the two read as the same control.
 */

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
}

type SegmentedSize = "sm" | "md";

const trackSizes: Record<SegmentedSize, string> = {
  sm: "gap-0.5 p-0.5",
  md: "gap-1 p-1",
};

const optionSizes: Record<SegmentedSize, string> = {
  sm: "px-3 py-1",
  md: "px-4 py-1.5",
};

interface SegmentedToggleProps<T extends string> {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  size?: SegmentedSize;
  /** Announced to screen readers — the control has no visible label. */
  label: string;
  className?: string;
}

export function SegmentedToggle<T extends string>({
  options,
  value,
  onChange,
  size = "md",
  label,
  className = "",
}: SegmentedToggleProps<T>) {
  return (
    <div
      role="group"
      aria-label={label}
      className={`surface-inset inline-flex items-center ${trackSizes[size]} ${className}`}
    >
      {options.map((option) => {
        const isActive = option.value === value;

        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange(option.value)}
            className={`text-label rounded-full transition duration-150 ${optionSizes[size]} ${
              isActive
                ? "bg-white shadow-[0_2px_0_0_var(--color-ink)] -translate-y-px"
                : "opacity-70 hover:opacity-100"
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

export default SegmentedToggle;
