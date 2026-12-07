import { Component, Directive } from "@angular/core";
import { YearCalendarRoot as YearCalendarRootPrimitive } from "@fragiola/primitives-angular/year-calendar";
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

// YearCalendar — one year in a page of 12, in Angular (React's:
// ui/year-calendar.tsx): a page starts at a multiple of 12, so paging never
// shifts the rows; the arrows move by a year, Up and Down by a row, Page Up
// and Down by a page.
//
// Its parts are the MonthCalendar's (the part classes of
// ui/month-calendar.ts over Fragiola Primitives' shared month calendar
// parts), named `year-calendar-*`; only the Root is its own.
//
//   <div fuiYearCalendarRoot [(value)]="year">   `{ year }` or null
//     … the MonthCalendar's anatomy, every part `fuiYearCalendar…`
//   </div>
//   <div fuiYearCalendarTemplateSimple [(value)]="year"></div>

const shared = calendarTemplates("YearCalendar");
const templates = monthCalendarTemplates("YearCalendar");

const ROOT = [
    {
        directive: YearCalendarRootPrimitive,
        inputs: MONTH_CALENDAR_INPUTS.root,
        outputs: MONTH_CALENDAR_INPUTS.rootOutputs,
    },
];

@Directive({
    selector: "[fuiYearCalendarRoot]",
    hostDirectives: ROOT,
    host: { "data-slot": "year-calendar" },
})
export class YearCalendarRoot extends CalendarRootPart {}

@Directive({ selector: "[fuiYearCalendarHeader]" })
export class YearCalendarHeader extends CalendarHeaderPart {}

@Component({
    selector: "[fuiYearCalendarHeading]",
    hostDirectives: MONTH_CALENDAR_PRIMITIVES.heading,
    template: shared.heading,
})
export class YearCalendarHeading extends MonthCalendarHeadingPart {
    readonly slot = "year-calendar";
}

@Component({
    selector: "[fuiYearCalendarPrevButton]",
    imports: [LucideChevronLeft],
    hostDirectives: MONTH_CALENDAR_PRIMITIVES.prevButton,
    template: shared.prevButton,
})
export class YearCalendarPrevButton extends MonthCalendarPrevButtonPart {
    readonly slot = "year-calendar";
    readonly label = "Previous years";
}

@Component({
    selector: "[fuiYearCalendarNextButton]",
    imports: [LucideChevronRight],
    hostDirectives: MONTH_CALENDAR_PRIMITIVES.nextButton,
    template: shared.nextButton,
})
export class YearCalendarNextButton extends MonthCalendarNextButtonPart {
    readonly slot = "year-calendar";
    readonly label = "Next years";
}

@Component({
    selector: "[fuiYearCalendarCell]",
    hostDirectives: MONTH_CALENDAR_PRIMITIVES.cell,
    template: shared.cell,
})
export class YearCalendarCell extends MonthCalendarCellPart {
    readonly slot = "year-calendar";
}

@Component({
    selector: "[fuiYearCalendarRow]",
    imports: [YearCalendarCell],
    hostDirectives: MONTH_CALENDAR_PRIMITIVES.row,
    template: templates.row,
})
export class YearCalendarRow extends MonthCalendarRowPart {
    readonly slot = "year-calendar";
}

@Component({
    selector: "[fuiYearCalendarGridBody]",
    imports: [YearCalendarRow],
    hostDirectives: MONTH_CALENDAR_PRIMITIVES.gridBody,
    template: templates.gridBody,
})
export class YearCalendarGridBody extends MonthCalendarGridBodyPart {
    readonly slot = "year-calendar";
}

@Component({
    selector: "[fuiYearCalendarGrid]",
    imports: [YearCalendarGridBody],
    hostDirectives: MONTH_CALENDAR_PRIMITIVES.grid,
    template: templates.grid,
})
export class YearCalendarGrid extends MonthCalendarGridPart {
    readonly slot = "year-calendar";
}

/** Template.Simple — the whole calendar from its Root's inputs: its page. */
@Component({
    selector: "[fuiYearCalendarTemplateSimple]",
    imports: [
        CalendarMonth,
        YearCalendarHeader,
        YearCalendarPrevButton,
        YearCalendarHeading,
        YearCalendarNextButton,
        YearCalendarGrid,
    ],
    hostDirectives: ROOT,
    host: { "data-slot": "year-calendar" },
    template: templates.page,
})
export class YearCalendarTemplateSimple extends CalendarRootPart {}

/** YearCalendar's directives and components, for a component's `imports`. */
export const YEAR_CALENDAR = [
    YearCalendarRoot,
    YearCalendarHeader,
    YearCalendarHeading,
    YearCalendarPrevButton,
    YearCalendarNextButton,
    YearCalendarGrid,
    YearCalendarGridBody,
    YearCalendarRow,
    YearCalendarCell,
    YearCalendarTemplateSimple,
] as const;
