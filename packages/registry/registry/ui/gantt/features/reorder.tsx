"use client";

import {
    DropIndicator as DropIndicatorPrimitive,
    type DropIndicatorProps,
    type DropIndicatorState,
} from "@fragiola/gantt-react/reorder";
import { timeline } from "#/families/timeline";
import { cn } from "#/lib/cn";
import { withStateClass } from "../parts";

// The reorder feature's part (`@fragiola/gantt-react/reorder`): where a
// dragged row lands. Only this file imports the entry. A row is dragged by
// its list cell, or moved and indented with Alt and the arrows.

// The drop indicator, once inside the Root: a `ring` line before or after
// the target row, a `ring` box around a summary the row would go inside,
// `palette-danger` when the move is refused.
function DropIndicator({ className, ...props }: DropIndicatorProps) {
    return (
        <DropIndicatorPrimitive
            data-slot="gantt-drop-indicator"
            className={withStateClass(
                (state: DropIndicatorState) =>
                    cn(
                        timeline.dropIndicator(),
                        state.indicator?.refused && timeline.danger(),
                    ),
                className,
            )}
            {...props}
        />
    );
}

export { DropIndicator };
