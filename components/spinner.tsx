/**
 * The loading ring.
 *
 * `role="status"` makes it a polite live region, so assistive tech hears the
 * label instead of nothing at all — the ring itself is decorative and hidden.
 * The look lives in the `spinner` utility in `app/globals.css`; size it here.
 */
export function Spinner({ label, className = "" }: { label: string; className?: string }) {
  return (
    <div role="status" className={`flex items-center justify-center ${className}`}>
      <span className="spinner size-12" aria-hidden="true" />
      <span className="sr-only">{label}</span>
    </div>
  );
}

export default Spinner;
