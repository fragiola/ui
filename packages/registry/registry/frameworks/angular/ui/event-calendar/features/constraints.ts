import { Component, input } from "@angular/core";
import {
    CalendarBusinessHoursDirective as BusinessHoursPrimitive,
    type BusinessHoursState,
} from "@fragiola/calendar-angular/constraints";
import { schedule } from "#/families/schedule";
import { type ClassName, withClass } from "../parts";

// The constraints feature's part (`@fragiola/calendar-angular/constraints`),
// in Angular (React's: ui/event-calendar/features/constraints.tsx): a day's
// business hours in its Column. Only this file imports the entry. The days
// and slots within business hours carry `data-business-hours`, which the
// `schedule` family reads (the others are dimmed), and a target the
// constraints refuse shows no DragPreview. The package's directive is
// structural: the part renders the elements it shows (a `contents` host).

/**
 * A day's business hours: the opening and the closing time as dashed `line`
 * rules across the column.
 *
 *   <div fuiEventCalendarBusinessHours></div>
 */
@Component({
    selector: "[fuiEventCalendarBusinessHours]",
    imports: [BusinessHoursPrimitive],
    host: { class: "contents" },
    template: `<div *calendarBusinessHours="let hours" data-slot="event-calendar-business-hours" [class]="classes(hours)"></div>`,
})
export class EventCalendarBusinessHours {
    readonly userClass = input<ClassName<BusinessHoursState>>("", {
        alias: "class",
    });

    protected classes(state: BusinessHoursState): string {
        return withClass(schedule.businessHours(), this.userClass(), state);
    }
}
