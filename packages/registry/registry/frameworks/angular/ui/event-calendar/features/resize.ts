import { Component, input } from "@angular/core";
import {
    CalendarResizeHandleDirective as ResizeHandlePrimitive,
    type ResizeHandleState,
} from "@fragiola/calendar-angular/resize";
import { schedule } from "#/families/schedule";
import { type ClassName, withClass } from "../parts";

// The resize feature's part (`@fragiola/calendar-angular/resize`), in
// Angular (React's: ui/event-calendar/features/resize.tsx): a handle on an
// event's edge. Only this file imports the entry. The entry's DragPreview is
// the drag and drop one (./drag-and-drop.ts). The package's directive is
// structural: the part renders the element it shows (a `contents` host).

/**
 * A handle that resizes its event from `edge` (`start` or `end`), inside a
 * Segment or a TimeEvent: a strip on that edge, the cursor its axis, a
 * short grip on a timed event's edge while it is hovered. Hidden from
 * assistive technology: the keyboard resizes a grabbed event with Shift
 * and the arrows.
 *
 *   <div fuiEventCalendarResizeHandle edge="end"></div>
 */
@Component({
    selector: "[fuiEventCalendarResizeHandle]",
    imports: [ResizeHandlePrimitive],
    host: { class: "contents" },
    template: `<div *calendarResizeHandle="edge(); let handle" data-slot="event-calendar-resize-handle" [class]="classes(handle)"></div>`,
})
export class EventCalendarResizeHandle {
    /** the edge it moves: the event's `start` or its `end` */
    readonly edge = input.required<"start" | "end">();
    readonly userClass = input<ClassName<ResizeHandleState>>("", {
        alias: "class",
    });

    protected classes(state: ResizeHandleState): string {
        return withClass(schedule.resizeHandle(), this.userClass(), state);
    }
}
