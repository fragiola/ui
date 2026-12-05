"use client";

import {
    DragPreview as DragPreviewPrimitive,
    type DragPreviewProps,
    type DragPreviewState,
} from "@fragiola/calendar-react/drag-and-drop";
import { schedule } from "#/families/schedule";
import { cn } from "#/lib/cn";

// The drag and drop feature's part (`@fragiola/calendar-react/drag-and-drop`,
// which `/resize` re-exports and `/external-drop` previews through): where a
// moved, resized or dropped-in event would land, laid out as the event in a
// Column, a Week or the AllDayRow. Only this file imports the entry.

// The landing place: a dashed `ring` box over a faint `ring` fill, solid for
// an event coming in from outside (`external`, read from the state's
// `preview.kind`: no attribute marks it). Its content (the event's title,
// its new times) is the app's. A target the calendar refuses (a constraint,
// `validRange`) shows none.
function DragPreview({ className, ...props }: DragPreviewProps) {
    return (
        <DragPreviewPrimitive
            data-slot="event-calendar-drag-preview"
            className={(state: DragPreviewState) =>
                cn(
                    schedule.dragPreview(),
                    state.preview.kind === "external" && schedule.external(),
                    typeof className === "function"
                        ? className(state)
                        : className,
                )
            }
            {...props}
        />
    );
}

export { DragPreview };
