import { Component, Directive } from "@angular/core";
import { MonthRangeCalendarRoot as MonthRangeCalendarRootPrimitive } from "@fragiola/primitives-angular/month-range-calendar";
import { LucideChevronLeft, LucideChevronRight } from "@lucide/angular";
import {
    CalendarHeaderPart,
    CalendarMonth,
    CalendarRootPart,
    calendarTemplates,
} from "#/ui/calendar";
import {
    MONTH_CALENDAR_INPUTS,
    MONTH_CALENDAR_PRIMITIVES,
    MonthCalendarCellPart,
    MonthCalendarGridBodyPart,
    MonthCalendarGridPart,
    MonthCalendarHeadingPart,
    MonthCalendarNextButtonPart,
    MonthCalendarPrevButtonPart,
    MonthCalendarRowPart,
    monthCalendarTemplates,
} from "#/ui/month-calendar";

// MonthRangeCalendar — a range of months, in Angular (React's:
// ui/month-range-calendar.tsx): the first choice starts it, the second ends
// it; the months between preview it. The ends are `checked`, the months
// between the Calendar's band.
//
// Its parts are the MonthCalendar's (the part classes of
// ui/month-calendar.ts over Fragiola Primitives' shared month calendar
// parts), named `month-range-calendar-*`; only the Root is its own.
//
//   <div fuiMonthRangeCalendarRoot [(value)]="range">   `{ start, end }` or null
//     … the MonthCalendar's anatomy, every part `fuiMonthRangeCalendar…`
//   </div>
//   <div fuiMonthRangeCalendarTemplateSimple [(value)]="range"></div>

const shared = calendarTemplates("MonthRangeCalendar");
const templates = monthCalendarTemplates("MonthRangeCalendar");

const ROOT = [
    {
        directive: MonthRangeCalendarRootPrimitive,
        inputs: MONTH_CALENDAR_INPUTS.root,
        outputs: MONTH_CALENDAR_INPUTS.rootOutputs,
    },
];

@Directive({
    selector: "[fuiMonthRangeCalendarRoot]",
    hostDirectives: ROOT,
    host: { "data-slot": "month-range-calendar" },
})
export class MonthRangeCalendarRoot extends CalendarRootPart {}

@Directive({ selector: "[fuiMonthRangeCalendarHeader]" })
export class MonthRangeCalendarHeader extends CalendarHeaderPart {}

@Component({
    selector: "[fuiMonthRangeCalendarHeading]",
    hostDirectives: MONTH_CALENDAR_PRIMITIVES.heading,
    template: shared.heading,
})
export class MonthRangeCalendarHeading extends MonthCalendarHeadingPart {
    readonly slot = "month-range-calendar";
}

@Component({
    selector: "[fuiMonthRangeCalendarPrevButton]",
    imports: [LucideChevronLeft],
    hostDirectives: MONTH_CALENDAR_PRIMITIVES.prevButton,
    template: shared.prevButton,
})
export class MonthRangeCalendarPrevButton extends MonthCalendarPrevButtonPart {
    readonly slot = "month-range-calendar";
    readonly label = "Previous year";
}

@Component({
    selector: "[fuiMonthRangeCalendarNextButton]",
    imports: [LucideChevronRight],
    hostDirectives: MONTH_CALENDAR_PRIMITIVES.nextButton,
    template: shared.nextButton,
})
export class MonthRangeCalendarNextButton extends MonthCalendarNextButtonPart {
    readonly slot = "month-range-calendar";
    readonly label = "Next year";
}

@Component({
    selector: "[fuiMonthRangeCalendarCell]",
    hostDirectives: MONTH_CALENDAR_PRIMITIVES.cell,
    template: shared.cell,
})
export class MonthRangeCalendarCell extends MonthCalendarCellPart {
    readonly slot = "month-range-calendar";
}

@Component({
    selector: "[fuiMonthRangeCalendarRow]",
    imports: [MonthRangeCalendarCell],
    hostDirectives: MONTH_CALENDAR_PRIMITIVES.row,
    template: templates.row,
})
export class MonthRangeCalendarRow extends MonthCalendarRowPart {
    readonly slot = "month-range-calendar";
}

@Component({
    selector: "[fuiMonthRangeCalendarGridBody]",
    imports: [MonthRangeCalendarRow],
    hostDirectives: MONTH_CALENDAR_PRIMITIVES.gridBody,
    template: templates.gridBody,
})
export class MonthRangeCalendarGridBody extends MonthCalendarGridBodyPart {
    readonly slot = "month-range-calendar";
}

@Component({
    selector: "[fuiMonthRangeCalendarGrid]",
    imports: [MonthRangeCalendarGridBody],
    hostDirectives: MONTH_CALENDAR_PRIMITIVES.grid,
    template: templates.grid,
})
export class MonthRangeCalendarGrid extends MonthCalendarGridPart {
    readonly slot = "month-range-calendar";
}

/** Template.Simple — the whole calendar from its Root's inputs: its page. */
@Component({
    selector: "[fuiMonthRangeCalendarTemplateSimple]",
    imports: [
        CalendarMonth,
        MonthRangeCalendarHeader,
        MonthRangeCalendarPrevButton,
        MonthRangeCalendarHeading,
        MonthRangeCalendarNextButton,
        MonthRangeCalendarGrid,
    ],
    hostDirectives: ROOT,
    host: { "data-slot": "month-range-calendar" },
    template: templates.page,
})
export class MonthRangeCalendarTemplateSimple extends CalendarRootPart {}

/** MonthRangeCalendar's directives and components, for a component's `imports`. */
export const MONTH_RANGE_CALENDAR = [
    MonthRangeCalendarRoot,
    MonthRangeCalendarHeader,
    MonthRangeCalendarHeading,
    MonthRangeCalendarPrevButton,
    MonthRangeCalendarNextButton,
    MonthRangeCalendarGrid,
    MonthRangeCalendarGridBody,
    MonthRangeCalendarRow,
    MonthRangeCalendarCell,
    MonthRangeCalendarTemplateSimple,
] as const;
