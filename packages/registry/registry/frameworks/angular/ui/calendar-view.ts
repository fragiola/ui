import { Component, computed, Directive, inject, input } from "@angular/core";
import {
    CalendarViewRoot as CalendarViewRootPrimitive,
    CalendarViewTrigger as CalendarViewTriggerPrimitive,
} from "@fragiola/primitives-angular/calendar-view";
import { LucideChevronDown } from "@lucide/angular";
import { calendar } from "#/families/calendar";
import { cn } from "#/lib/cn";
import {
    CalendarGrid,
    CalendarHeader,
    CalendarHeading,
    CalendarMonth,
    CalendarNextButton,
    CalendarPrevButton,
} from "#/ui/calendar";
import {
    MonthCalendarGrid,
    MonthCalendarHeading,
    MonthCalendarNextButton,
    MonthCalendarPrevButton,
    MonthCalendarRoot,
} from "#/ui/month-calendar";
import {
    YearCalendarGrid,
    YearCalendarHeading,
    YearCalendarNextButton,
    YearCalendarPrevButton,
    YearCalendarRoot,
} from "#/ui/year-calendar";

// CalendarView — a day calendar's grid switched between days, months and
// years, in Angular (React's: ui/calendar-view.tsx): the Trigger goes one
// view up, a choice in a view goes back down to it (navigation only: the
// value is chosen in the day grid), and the new view's focused cell takes
// the focus. It goes inside a Calendar, RangeCalendar or MultipleCalendar
// Root, inline or in a picker's popup.
//
//   <ng-container fuiCalendarViewRoot #views="fuiCalendarViewRoot">
//                         the view state (`[(view)]`, `defaultView`), no element;
//                         `views.view()` is "day", "month" or "year"
//     <button fuiCalendarViewTrigger><span fuiCalendarHeading></span></button>
//                         the heading as a button (`calendar.viewTrigger`), with a chevron
//   </ng-container>
//
//   <div fuiCalendarViewTemplateSimple defaultView="year"></div>
//                         the three views: the day grid with the page buttons, the
//                         month calendar, the year calendar, each headed by the
//                         Trigger. Its element is `contents`: the views sit in the
//                         calendar's Root as React's do.

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

const ROOT = [
    {
        directive: CalendarViewRootPrimitive,
        inputs: ["view", "defaultView"],
        outputs: ["viewChange", "viewChangeDetails"],
    },
];

/** Root — the view state, no element: `view()` is the view shown. */
@Directive({
    selector: "[fuiCalendarViewRoot]",
    exportAs: "fuiCalendarViewRoot",
    hostDirectives: ROOT,
})
export class CalendarViewRoot {
    readonly view = inject(CalendarViewRootPrimitive).view;
}

/** Trigger — the heading as a button that goes one view up, a chevron after it (none in the year view). */
@Component({
    selector: "[fuiCalendarViewTrigger]",
    imports: [LucideChevronDown],
    hostDirectives: [CalendarViewTriggerPrimitive],
    host: { "data-slot": "calendar-view-trigger", "[class]": "classes()" },
    template: `<ng-content /><svg lucideChevronDown aria-hidden="true" class="in-data-[view=year]:hidden"></svg>`,
})
export class CalendarViewTrigger {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn(calendar.viewTrigger(), this.userClass()),
    );
}

/** Template.Simple — the three views, each headed by the Trigger holding its heading. */
@Component({
    selector: "[fuiCalendarViewTemplateSimple]",
    imports: [
        CalendarViewTrigger,
        CalendarMonth,
        CalendarHeader,
        CalendarPrevButton,
        CalendarHeading,
        CalendarNextButton,
        CalendarGrid,
        MonthCalendarRoot,
        MonthCalendarPrevButton,
        MonthCalendarHeading,
        MonthCalendarNextButton,
        MonthCalendarGrid,
        YearCalendarRoot,
        YearCalendarPrevButton,
        YearCalendarHeading,
        YearCalendarNextButton,
        YearCalendarGrid,
    ],
    hostDirectives: ROOT,
    host: { class: "contents" },
    template: `@switch (view()) {@case ("day") {<div fuiCalendarMonth><div fuiCalendarHeader><button fuiCalendarPrevButton></button><button fuiCalendarViewTrigger><span fuiCalendarHeading></span></button><button fuiCalendarNextButton></button></div><table fuiCalendarGrid></table></div>} @case ("month") {<div fuiMonthCalendarRoot><div fuiCalendarMonth><div fuiCalendarHeader><button fuiMonthCalendarPrevButton></button><button fuiCalendarViewTrigger><span fuiMonthCalendarHeading></span></button><button fuiMonthCalendarNextButton></button></div><table fuiMonthCalendarGrid></table></div></div>} @default {<div fuiYearCalendarRoot><div fuiCalendarMonth><div fuiCalendarHeader><button fuiYearCalendarPrevButton></button><button fuiCalendarViewTrigger><span fuiYearCalendarHeading></span></button><button fuiYearCalendarNextButton></button></div><table fuiYearCalendarGrid></table></div></div>}}<ng-content />`,
})
export class CalendarViewTemplateSimple {
    protected readonly view = inject(CalendarViewRootPrimitive).view;
}

/** CalendarView's directives and components, for a component's `imports`. */
export const CALENDAR_VIEW = [
    CalendarViewRoot,
    CalendarViewTrigger,
    CalendarViewTemplateSimple,
] as const;
