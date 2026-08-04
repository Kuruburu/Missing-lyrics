"use client";
import Image from "next/image";
import { type ComponentPropsWithRef, type CSSProperties, forwardRef, type ReactNode } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { SetupItem } from "@/lib/stores/game-setup";
import { DRAG_TRANSITION } from "@/constants/transitions";

interface SetupRowProps {
  item: SetupItem;
  /** 1-based position badge; omit where order is meaningless. */
  position?: number | null;
  /** Drag handle, rendered before the actions. */
  handle?: ReactNode;
  /** Trailing buttons — remove, add, … */
  actions?: ReactNode;
  /** Given, the row's badge/cover/text become one button. */
  onSelect?: () => void;
  /** Only meaningful alongside `onSelect`. */
  isSelected?: boolean;
  className?: string;
  style?: CSSProperties;
}

export const SetupRow = forwardRef<HTMLLIElement, SetupRowProps>(function SetupRow(
  { item, position = null, handle, actions, onSelect, isSelected = false, className = "", style },
  ref
) {
  const content = (
    <>
      {position !== null ? <span className="text-label w-5 shrink-0 text-center tabular-nums">{position}</span> : null}

      <div className="relative size-14 shrink-0 overflow-hidden rounded-xl border-2 border-ink bg-linear-to-br from-action-from to-action-to">
        {item.imageUrl ? (
          <Image src={item.imageUrl} alt="" fill sizes="56px" className="object-cover" />
        ) : (
          <span aria-hidden className="text-subtitle absolute inset-0 flex items-center justify-center">
            ♪
          </span>
        )}
      </div>

      <div className="min-w-0 flex-1 text-left">
        <p className="text-label truncate">{item.title}</p>
        {item.description ? <p className="text-description truncate">{item.description}</p> : null}
      </div>
    </>
  );

  return (
    <li ref={ref} style={style} className={`surface-row flex items-center gap-3 p-2 ${className}`}>
      {onSelect ? (
        // Only the row's own content becomes the button — a handle or an action
        // button nested inside another button would not be valid markup.
        <button
          type="button"
          onClick={onSelect}
          aria-current={isSelected ? "true" : undefined}
          className="flex min-w-0 flex-1 items-center gap-3 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
          {content}
        </button>
      ) : (
        content
      )}

      {handle}
      {actions}
    </li>
  );
});

/** Small circular button matching the row's outline — remove, drag, … */
export function RowIconButton({
  label,
  className = "",
  children,
  ...props
}: ComponentPropsWithRef<"button"> & {
  label: string;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`
        text-label flex size-9 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-white/70 transition duration-150 
        hover:bg-action-from focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${className}
      `}
      {...props}
    >
      {children}
    </button>
  );
}

function GripIcon() {
  return (
    <svg viewBox="0 0 16 16" className="size-4" aria-hidden fill="currentColor">
      {[4, 8, 12].map((y) => [5, 11].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.4" />))}
    </svg>
  );
}

interface SortableSetupRowProps {
  item: SetupItem;
  position: number;
  onRemove: () => void;
  removeLabel: string;
  dragLabel: string;
}

export function SortableSetupRow({ item, position, onRemove, removeLabel, dragLabel }: SortableSetupRowProps) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id: item.id,
    transition: DRAG_TRANSITION,
  });

  return (
    <SetupRow
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      // The real row stays in place as a hole while the overlay copy flies.
      className={isDragging ? "opacity-30" : ""}
      item={item}
      position={position}
      handle={
        <RowIconButton
          label={dragLabel}
          ref={setActivatorNodeRef}
          className="cursor-grab touch-none"
          {...attributes}
          {...listeners}
        >
          <GripIcon />
        </RowIconButton>
      }
      actions={
        <RowIconButton label={removeLabel} onClick={onRemove}>
          ×
        </RowIconButton>
      }
    />
  );
}
