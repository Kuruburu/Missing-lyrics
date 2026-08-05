import { Spinner } from "@/components/spinner";

/**
 * Stand-in for a panel that is still waiting on the database.
 *
 * It draws the panel's own box — `surface-panel`, the same padding and the same
 * flex sizing — so the contents arriving swaps what is inside the panel rather
 * than resizing the page around it. Below `lg` the frame hugs its contents and
 * a lone spinner would collapse the box to a sliver, hence the `min-h-40`;
 * from `lg` up the frame is fixed and the box has to be able to shrink again,
 * hence `lg:min-h-0` (a variant, so it wins over the base at that width).
 *
 * Omit `label` for a panel that is only holding space beside one that already
 * has a spinner — two rings on one screen read as two separate waits.
 */
export function PanelFallback({ label, className = "" }: { label?: string; className?: string }) {
  return (
    <section
      className={`surface-panel flex min-h-40 flex-1 items-center justify-center p-4 sm:p-5 lg:min-h-0 ${className}`}
    >
      {label ? <Spinner label={label} /> : null}
    </section>
  );
}

export default PanelFallback;
