import { Component, Directive } from "@angular/core";
import { YearRangeCalendarRoot as YearRangeCalendarRootPrimitive } from "@fragiola/primitives-angular/year-range-calendar";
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

// YearRangeCalendar — a range of years, in Angular (React's:
// ui/year-range-calendar.tsx): the first choice starts it, the second ends
// it; the years between preview it. The ends are `checked`, the years
// between the Calendar's band.
//
// Its parts are the MonthCalendar's (the part classes of
// ui/month-calendar.ts over Fragiola Primitives' shared month calendar
// parts), named `year-range-calendar-*`; only the Root is its own.
//
//   <div fuiYearRangeCalendarRoot [(value)]="range">   `{ start, end }` or null
//     … the MonthCalendar's anatomy, every part `fuiYearRangeCalendar…`
//   </div>
//   <div fuiYearRangeCalendarTemplateSimple [(value)]="range"></div>

const shared = calendarTemplates("YearRangeCalendar");
const templates = monthCalendarTemplates("YearRangeCalendar");

const ROOT = [
    {
        directive: YearRangeCalendarRootPrimitive,
        inputs: MONTH_CALENDAR_INPUTS.root,
        outputs: MONTH_CALENDAR_INPUTS.rootOutputs,
    },
];

@Directive({
    selector: "[fuiYearRangeCalendarRoot]",
    hostDirectives: ROOT,
    host: { "data-slot": "year-range-calendar" },
})
export class YearRangeCalendarRoot extends CalendarRootPart {}

@Directive({ selector: "[fuiYearRangeCalendarHeader]" })
export class YearRangeCalendarHeader extends CalendarHeaderPart {}

@Component({
    selector: "[fuiYearRangeCalendarHeading]",
    hostDirectives: MONTH_CALENDAR_PRIMITIVES.heading,
    template: shared.heading,
})
export class YearRangeCalendarHeading extends MonthCalendarHeadingPart {
    readonly slot = "year-range-calendar";
}

@Component({
    selector: "[fuiYearRangeCalendarPrevButton]",
    imports: [LucideChevronLeft],
    hostDirectives: MONTH_CALENDAR_PRIMITIVES.prevButton,
    template: shared.prevButton,
})
export class YearRangeCalendarPrevButton extends MonthCalendarPrevButtonPart {
    readonly slot = "year-range-calendar";
    readonly label = "Previous years";
}

@Component({
    selector: "[fuiYearRangeCalendarNextButton]",
    imports: [LucideChevronRight],
    hostDirectives: MONTH_CALENDAR_PRIMITIVES.nextButton,
    template: shared.nextButton,
})
export class YearRangeCalendarNextButton extends MonthCalendarNextButtonPart {
    readonly slot = "year-range-calendar";
    readonly label = "Next years";
}

@Component({
    selector: "[fuiYearRangeCalendarCell]",
    hostDirectives: MONTH_CALENDAR_PRIMITIVES.cell,
    template: shared.cell,
})
export class YearRangeCalendarCell extends MonthCalendarCellPart {
    readonly slot = "year-range-calendar";
}

@Component({
    selector: "[fuiYearRangeCalendarRow]",
    imports: [YearRangeCalendarCell],
    hostDirectives: MONTH_CALENDAR_PRIMITIVES.row,
    template: templates.row,
})
export class YearRangeCalendarRow extends MonthCalendarRowPart {
    readonly slot = "year-range-calendar";
}

@Component({
    selector: "[fuiYearRangeCalendarGridBody]",
    imports: [YearRangeCalendarRow],
    hostDirectives: MONTH_CALENDAR_PRIMITIVES.gridBody,
    template: templates.gridBody,
})
export class YearRangeCalendarGridBody extends MonthCalendarGridBodyPart {
    readonly slot = "year-range-calendar";
}

@Component({
    selector: "[fuiYearRangeCalendarGrid]",
    imports: [YearRangeCalendarGridBody],
    hostDirectives: MONTH_CALENDAR_PRIMITIVES.grid,
    template: templates.grid,
})
export class YearRangeCalendarGrid extends MonthCalendarGridPart {
    readonly slot = "year-range-calendar";
}

/** Template.Simple — the whole calendar from its Root's inputs: its page. */
@Component({
    selector: "[fuiYearRangeCalendarTemplateSimple]",
    imports: [
        CalendarMonth,
        YearRangeCalendarHeader,
        YearRangeCalendarPrevButton,
        YearRangeCalendarHeading,
        YearRangeCalendarNextButton,
        YearRangeCalendarGrid,
    ],
    hostDirectives: ROOT,
    host: { "data-slot": "year-range-calendar" },
    template: templates.page,
})
export class YearRangeCalendarTemplateSimple extends CalendarRootPart {}

/** YearRangeCalendar's directives and components, for a component's `imports`. */
export const YEAR_RANGE_CALENDAR = [
    YearRangeCalendarRoot,
    YearRangeCalendarHeader,
    YearRangeCalendarHeading,
    YearRangeCalendarPrevButton,
    YearRangeCalendarNextButton,
    YearRangeCalendarGrid,
    YearRangeCalendarGridBody,
    YearRangeCalendarRow,
    YearRangeCalendarCell,
    YearRangeCalendarTemplateSimple,
] as const;
