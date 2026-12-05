"use client";

import {
    ResizeHandle as ResizeHandlePrimitive,
    type ResizeHandleProps,
} from "@fragiola/calendar-react/resize";
import { schedule } from "#/families/schedule";
import { withClass } from "../parts";

// The resize feature's part (`@fragiola/calendar-react/resize`): a handle
// on an event's edge. Only this file imports the entry. The entry's
// DragPreview is the drag and drop one (./drag-and-drop.tsx).

// A handle that resizes its event from `edge` (`start` or `end`), inside a
// Segment or a TimeEvent: a strip on that edge, the cursor its axis, a
// short grip on a timed event's edge while it is hovered. Hidden from
// assistive technology: the keyboard resizes a grabbed event with Shift
// and the arrows.
function ResizeHandle({ className, ...props }: ResizeHandleProps) {
    return (
        <ResizeHandlePrimitive
            data-slot="event-calendar-resize-handle"
            className={withClass(schedule.resizeHandle(), className)}
            {...props}
        />
    );
}

export { ResizeHandle };
