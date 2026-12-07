import { Component, input } from "@angular/core";
import {
    CalendarNowIndicatorDirective as NowIndicatorPrimitive,
    type NowIndicatorState,
} from "@fragiola/calendar-angular/now-indicator";
import { schedule } from "#/families/schedule";
import { type ClassName, withClass } from "../parts";

// The now indicator feature's part (`@fragiola/calendar-angular/now-indicator`),
// in Angular (React's: ui/event-calendar/features/now-indicator.tsx): the
// current time in today's Column. Only this file imports the entry. The
// package's directive is structural: the part renders the element it shows
// (a `contents` host).

/**
 * The current time: `palette-danger`'s line across today's column, a dot at
 * its inline start, over the events; the engine's clock moves it.
 *
 *   <div fuiEventCalendarNowIndicator></div>
 */
@Component({
    selector: "[fuiEventCalendarNowIndicator]",
    imports: [NowIndicatorPrimitive],
    host: { class: "contents" },
    template: `<div *calendarNowIndicator="let now" data-slot="event-calendar-now-indicator" [class]="classes(now)"></div>`,
})
export class EventCalendarNowIndicator {
    readonly userClass = input<ClassName<NowIndicatorState>>("", {
        alias: "class",
    });

    protected classes(state: NowIndicatorState): string {
        return withClass(schedule.nowIndicator(), this.userClass(), state);
    }
}
