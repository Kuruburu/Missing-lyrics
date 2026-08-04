"use client";

/**
 * A single on/off setting: label on the left, sliding knob on the right.
 *
 * Distinct from <SegmentedToggle>, which picks one of several mutually
 * exclusive values — these turn independently.
 */

interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  description?: string;
  className?: string;
}

export function Switch({ checked, onChange, label, description, className = "" }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`group flex w-full items-center gap-3 rounded-2xl p-2 text-left transition duration-150 hover:bg-white/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${className}`}
    >
      <span className="min-w-0 flex-1">
        <span className="text-label block truncate">{label}</span>
        {description ? <span className="text-description block truncate">{description}</span> : null}
      </span>

      <span
        aria-hidden
        className={`relative flex h-7 w-12 shrink-0 items-center rounded-full border-2 border-ink transition duration-150 ${
          checked ? "bg-action-from" : "bg-ink/10"
        }`}
      >
        <span
          className={`absolute size-5 rounded-full border-2 border-ink bg-white transition-[left] duration-150 ${
            checked ? "left-[calc(100%-1.375rem)]" : "left-0.5"
          }`}
        />
      </span>
    </button>
  );
}

export default Switch;
