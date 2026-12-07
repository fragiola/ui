import { Component, Directive } from "@angular/core";
import { RangeCalendarRoot as RangeCalendarRootPrimitive } from "@fragiola/primitives-angular/range-calendar";
import { LucideChevronLeft, LucideChevronRight } from "@lucide/angular";
import {
    CALENDAR_INPUTS,
    CalendarGridBodyPart,
    CalendarGridHeaderPart,
    CalendarGridPart,
    CalendarHeaderCellPart,
    CalendarHeaderPart,
    CalendarMonthPart,
    CalendarMonthsPart,
    CalendarRootPart,
    CalendarRowPart,
    calendarTemplates,
    DAY_CALENDAR_PRIMITIVES,
    DayCalendarCellPart,
    DayCalendarHeadingPart,
    DayCalendarNextButtonPart,
    DayCalendarPrevButtonPart,
    DayCalendarTemplatePart,
} from "#/ui/calendar";

// RangeCalendar — a range of dates, in Angular (React's:
// ui/range-calendar.tsx): the first choice starts it, the second ends it
// (swapped when it comes first), and the dates between preview the range
// under the pointer or the focus. Escape cancels a started range before an
// enclosing layer closes.
//
// Its parts are the Calendar's (the part classes of ui/calendar.ts over
// Fragiola Primitives' shared calendar parts), named `range-calendar-*`;
// only the Root is its own. The range is the `calendar` family's: the start
// and the end are `checked` (the `ring` box), the dates between are one
// `soft` band joined to them, rounded at a week's ends, logical in RTL; a
// range being chosen is the half-`soft` preview.
//
//   <div fuiRangeCalendarRoot [(value)]="range">   `{ start, end }` or null
//     … the Calendar's anatomy, every part `fuiRangeCalendar…`
//   </div>
//   <div fuiRangeCalendarTemplateSimple [(value)]="range" [visibleMonths]="2"></div>

const templates = calendarTemplates("RangeCalendar");

const ROOT = [
    {
        directive: RangeCalendarRootPrimitive,
        inputs: CALENDAR_INPUTS.root,
        outputs: CALENDAR_INPUTS.rootOutputs,
    },
];

@Directive({
    selector: "[fuiRangeCalendarRoot]",
    hostDirectives: ROOT,
    host: { "data-slot": "range-calendar" },
})
export class RangeCalendarRoot extends CalendarRootPart {}

@Directive({ selector: "[fuiRangeCalendarMonths]" })
export class RangeCalendarMonths extends CalendarMonthsPart {}

@Directive({ selector: "[fuiRangeCalendarMonth]" })
export class RangeCalendarMonth extends CalendarMonthPart {}

@Directive({ selector: "[fuiRangeCalendarHeader]" })
export class RangeCalendarHeader extends CalendarHeaderPart {}

@Component({
    selector: "[fuiRangeCalendarHeading]",
    hostDirectives: DAY_CALENDAR_PRIMITIVES.heading,
    template: templates.heading,
})
export class RangeCalendarHeading extends DayCalendarHeadingPart {
    readonly slot = "range-calendar";
}

@Component({
    selector: "[fuiRangeCalendarPrevButton]",
    imports: [LucideChevronLeft],
    hostDirectives: DAY_CALENDAR_PRIMITIVES.prevButton,
    template: templates.prevButton,
})
export class RangeCalendarPrevButton extends DayCalendarPrevButtonPart {
    readonly slot = "range-calendar";
}

@Component({
    selector: "[fuiRangeCalendarNextButton]",
    imports: [LucideChevronRight],
    hostDirectives: DAY_CALENDAR_PRIMITIVES.nextButton,
    template: templates.nextButton,
})
export class RangeCalendarNextButton extends DayCalendarNextButtonPart {
    readonly slot = "range-calendar";
}

@Component({
    selector: "[fuiRangeCalendarCell]",
    hostDirectives: DAY_CALENDAR_PRIMITIVES.cell,
    template: templates.cell,
})
export class RangeCalendarCell extends DayCalendarCellPart {
    readonly slot = "range-calendar";
}

@Component({
    selector: "[fuiRangeCalendarRow]",
    imports: [RangeCalendarCell],
    hostDirectives: DAY_CALENDAR_PRIMITIVES.row,
    template: templates.row,
})
export class RangeCalendarRow extends CalendarRowPart {
    readonly slot = "range-calendar";
}

@Component({
    selector: "[fuiRangeCalendarGridBody]",
    imports: [RangeCalendarRow],
    hostDirectives: DAY_CALENDAR_PRIMITIVES.gridBody,
    template: templates.gridBody,
})
export class RangeCalendarGridBody extends CalendarGridBodyPart {
    readonly slot = "range-calendar";
}

@Component({
    selector: "[fuiRangeCalendarHeaderCell]",
    hostDirectives: DAY_CALENDAR_PRIMITIVES.headerCell,
    template: templates.headerCell,
})
export class RangeCalendarHeaderCell extends CalendarHeaderCellPart {
    readonly slot = "range-calendar";
}

@Component({
    selector: "[fuiRangeCalendarGridHeader]",
    imports: [RangeCalendarHeaderCell],
    hostDirectives: DAY_CALENDAR_PRIMITIVES.gridHeader,
    template: templates.gridHeader,
})
export class RangeCalendarGridHeader extends CalendarGridHeaderPart {
    readonly slot = "range-calendar";
}

@Component({
    selector: "[fuiRangeCalendarGrid]",
    imports: [RangeCalendarGridHeader, RangeCalendarGridBody],
    hostDirectives: DAY_CALENDAR_PRIMITIVES.grid,
    template: templates.grid,
})
export class RangeCalendarGrid extends CalendarGridPart {
    readonly slot = "range-calendar";
}

/** Template.Simple — the whole calendar from its Root's inputs: every visible month. */
@Component({
    selector: "[fuiRangeCalendarTemplateSimple]",
    imports: [
        RangeCalendarMonths,
        RangeCalendarMonth,
        RangeCalendarHeader,
        RangeCalendarPrevButton,
        RangeCalendarHeading,
        RangeCalendarNextButton,
        RangeCalendarGrid,
    ],
    hostDirectives: ROOT,
    host: { "data-slot": "range-calendar" },
    template: templates.pages,
})
export class RangeCalendarTemplateSimple extends DayCalendarTemplatePart {}

/** RangeCalendar's directives and components, for a component's `imports`. */
export const RANGE_CALENDAR = [
    RangeCalendarRoot,
    RangeCalendarMonths,
    RangeCalendarMonth,
    RangeCalendarHeader,
    RangeCalendarHeading,
    RangeCalendarPrevButton,
    RangeCalendarNextButton,
    RangeCalendarGrid,
    RangeCalendarGridHeader,
    RangeCalendarHeaderCell,
    RangeCalendarGridBody,
    RangeCalendarRow,
    RangeCalendarCell,
    RangeCalendarTemplateSimple,
] as const;
