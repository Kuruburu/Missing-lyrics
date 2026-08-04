import { DropAnimation, defaultDropAnimationSideEffects } from "@dnd-kit/core";
import { SortableTransition } from "@dnd-kit/sortable/dist/hooks/types";

export const DRAG_TRANSITION: SortableTransition = {
  duration: 60,
  easing: "cubic-bezier(0.2, 0, 0, 1)",
};

export const DROP_ANIMATION: DropAnimation = {
  ...DRAG_TRANSITION,
  sideEffects: defaultDropAnimationSideEffects({
    styles: { active: { opacity: "0.3" } },
  }),
};
