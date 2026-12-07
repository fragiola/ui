import { NgTemplateOutlet } from "@angular/common";
import { Component, contentChild, input, TemplateRef } from "@angular/core";
import {
    CalendarDragPreviewDirective as DragPreviewPrimitive,
    type DragPreviewState,
} from "@fragiola/calendar-angular/drag-and-drop";
import { schedule } from "#/families/schedule";
import { cn } from "#/lib/cn";
import type { ClassName } from "../parts";

// The drag and drop feature's part (`@fragiola/calendar-angular/drag-and-drop`,
// which `/resize` re-exports and `/external-drop` previews through), in
// Angular (React's: ui/event-calendar/features/drag-and-drop.tsx): where a
// moved, resized or dropped-in event would land, laid out as the event in a
// Column, a Week or the AllDayRow. Only this file imports the entry. The
// package's directive is structural: the part renders the element it shows
// (a `contents` host).

/**
 * The landing place: a dashed `ring` box over a faint `ring` fill, solid for
 * an event coming in from outside (`external`, read from the state's
 * `preview.kind`: no attribute marks it). Its content (the event's title,
 * its new times) is the app's: the consumer's `<ng-template let-state>`. A
 * target the calendar refuses (a constraint, `validRange`) shows none.
 *
 *   <div fuiEventCalendarDragPreview>
 *     <ng-template let-state><span fuiEventCalendarEventTime>{{ times(state.preview) }}</span></ng-template>
 *   </div>
 */
@Component({
    selector: "[fuiEventCalendarDragPreview]",
    imports: [DragPreviewPrimitive, NgTemplateOutlet],
    host: { class: "contents" },
    template: `<div *calendarDragPreview="let preview" data-slot="event-calendar-drag-preview" [class]="classes(preview)"><ng-container [ngTemplateOutlet]="content() ?? null" [ngTemplateOutletContext]="{ $implicit: preview }" /></div>`,
})
export class EventCalendarDragPreview {
    readonly userClass = input<ClassName<DragPreviewState>>("", {
        alias: "class",
    });
    protected readonly content = contentChild(TemplateRef, {
        descendants: false,
    });

    protected classes(state: DragPreviewState): string {
        const className = this.userClass();
        return cn(
            schedule.dragPreview(),
            state.preview.kind === "external" && schedule.external(),
            typeof className === "function" ? className(state) : className,
        );
    }
}
