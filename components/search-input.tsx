"use client";

/**
 * A search field: pill well, with a clear button that appears once there is
 * something to clear.
 */

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  clearLabel: string;
  className?: string;
}

export function SearchInput({ value, onChange, placeholder, clearLabel, className = "" }: SearchInputProps) {
  return (
    <div
      className={`surface-field flex items-center gap-2 py-1.5 pr-1.5 pl-4 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ink ${className}`}
    >
      <input
        // type="search" for the semantics (and Escape-to-clear); its native
        // cancel button is hidden in favour of the one below, which matches
        // the rest of the UI.
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="text-default min-w-0 flex-1 bg-transparent outline-none placeholder:text-ink-muted [&::-webkit-search-cancel-button]:appearance-none"
      />

      {value ? (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label={clearLabel}
          title={clearLabel}
          className="text-label flex size-7 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-white/70 transition duration-150 hover:bg-action-from focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
          ×
        </button>
      ) : null}
    </div>
  );
}

export default SearchInput;
