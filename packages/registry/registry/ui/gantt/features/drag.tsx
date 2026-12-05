"use client";

import {
    DragPreview as DragPreviewPrimitive,
    type DragPreviewProps,
    type DragPreviewState,
    ProgressHandle as ProgressHandlePrimitive,
    type ProgressHandleProps,
    ResizeHandle as ResizeHandlePrimitive,
    type ResizeHandleProps,
} from "@fragiola/gantt-react/drag";
import { timeline } from "#/families/timeline";
import { cn } from "#/lib/cn";
import { withClass, withStateClass } from "../parts";

// The drag feature's parts (`@fragiola/gantt-react/drag`): the handles a bar
// renders and the preview of the candidate span. Only this file imports the
// entry, so a chart that never drags does not ship them. The bar itself is
// moved by a press on it, or by the keyboard (Space on a focused timeline
// cell, then the arrows).

// A handle that resizes its bar from `edge` (`start` or `end`), inside a
// Bar: a strip on that edge, the cursor its axis, a short grip while the bar
// is hovered. A summary's and a milestone's bar hide it. Hidden from
// assistive technology: the keyboard resizes a grabbed bar with Shift and
// the arrows.
function ResizeHandle({ className, ...props }: ResizeHandleProps) {
    return (
        <ResizeHandlePrimitive
            data-slot="gantt-resize-handle"
            className={withClass(timeline.resizeHandle(), className)}
            {...props}
        />
    );
}

// A handle that sets its bar's progress: put it inside the Progress, so it
// sits at the progress's end — a knob below the bar, shown while the bar is
// hovered.
function ProgressHandle({ className, ...props }: ProgressHandleProps) {
    return (
        <ProgressHandlePrimitive
            data-slot="gantt-progress-handle"
            className={withClass(timeline.progressHandle(), className)}
            {...props}
        />
    );
}

// The candidate span of a drag, once inside the Root: a dashed `ring` box
// where the bar would land, solid for a keyboard drag, `palette-danger`
// when refused. Its children (the candidate dates, a function of the
// preview) are the app's.
function DragPreview({ className, ...props }: DragPreviewProps) {
    return (
        <DragPreviewPrimitive
            data-slot="gantt-drag-preview"
            className={withStateClass(
                (state: DragPreviewState) =>
                    cn(
                        timeline.dragPreview(),
                        state.preview?.refused && timeline.danger(),
                    ),
                className,
            )}
            {...props}
        />
    );
}

export { DragPreview, ProgressHandle, ResizeHandle };
