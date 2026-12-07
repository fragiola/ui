import { Component, input } from "@angular/core";
import {
    CalendarSelectionDirective as SelectionPrimitive,
    type SelectionState,
} from "@fragiola/calendar-angular/selection";
import { schedule } from "#/families/schedule";
import { cn } from "#/lib/cn";
import type { ClassName } from "../parts";

// The selection feature's part (`@fragiola/calendar-angular/selection`), in
// Angular (React's: ui/event-calendar/features/selection.tsx): the
// highlight of the range selected, laid out as an event in a Column, a Week
// or the AllDayRow. Only this file imports the entry, so a calendar that
// never selects does not ship it. The package's directive is structural: the
// part renders the element it shows (a `contents` host).

/**
 * The selected range: a solid `ring` box over a faint `ring` fill, dashed
 * while it is drawn (`pending`, read from the state: no attribute marks
 * it). Hidden from assistive technology (the days and slots carry
 * `data-selected`).
 *
 *   <div fuiEventCalendarSelection></div>
 */
@Component({
    selector: "[fuiEventCalendarSelection]",
    imports: [SelectionPrimitive],
    host: { class: "contents" },
    template: `<div *calendarSelection="let selection" data-slot="event-calendar-selection" [class]="classes(selection)"></div>`,
})
export class EventCalendarSelection {
    readonly userClass = input<ClassName<SelectionState>>("", {
        alias: "class",
    });

    protected classes(state: SelectionState): string {
        const className = this.userClass();
        return cn(
            schedule.selection(),
            state.pending && schedule.pending(),
            typeof className === "function" ? className(state) : className,
        );
    }
}
