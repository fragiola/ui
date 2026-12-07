import { Component, Directive } from "@angular/core";
import { MultipleCalendarRoot as MultipleCalendarRootPrimitive } from "@fragiola/primitives-angular/multiple-calendar";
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

// MultipleCalendar — several dates, in Angular (React's:
// ui/multiple-calendar.tsx): a press, Enter or Space toggles a date;
// `maxSelected` caps how many; `name` submits one hidden input per date.
// Every other key is the Calendar's.
//
// Its parts are the Calendar's (the part classes of ui/calendar.ts over
// Fragiola Primitives' shared calendar parts), named `multiple-calendar-*`;
// only the Root is its own. Each chosen date is `checked` (the `ring` box),
// on its own: two chosen neighbours are two boxes, not a range.
//
//   <div fuiMultipleCalendarRoot [(value)]="dates">   a list of dates
//     … the Calendar's anatomy, every part `fuiMultipleCalendar…`
//   </div>
//   <div fuiMultipleCalendarTemplateSimple [(value)]="dates" [maxSelected]="3"></div>

const templates = calendarTemplates("MultipleCalendar");

const ROOT = [
    {
        directive: MultipleCalendarRootPrimitive,
        inputs: [...CALENDAR_INPUTS.root, "maxSelected", "name"],
        outputs: CALENDAR_INPUTS.rootOutputs,
    },
];

@Directive({
    selector: "[fuiMultipleCalendarRoot]",
    hostDirectives: ROOT,
    host: { "data-slot": "multiple-calendar" },
})
export class MultipleCalendarRoot extends CalendarRootPart {}

@Directive({ selector: "[fuiMultipleCalendarMonths]" })
export class MultipleCalendarMonths extends CalendarMonthsPart {}

@Directive({ selector: "[fuiMultipleCalendarMonth]" })
export class MultipleCalendarMonth extends CalendarMonthPart {}

@Directive({ selector: "[fuiMultipleCalendarHeader]" })
export class MultipleCalendarHeader extends CalendarHeaderPart {}

@Component({
    selector: "[fuiMultipleCalendarHeading]",
    hostDirectives: DAY_CALENDAR_PRIMITIVES.heading,
    template: templates.heading,
})
export class MultipleCalendarHeading extends DayCalendarHeadingPart {
    readonly slot = "multiple-calendar";
}

@Component({
    selector: "[fuiMultipleCalendarPrevButton]",
    imports: [LucideChevronLeft],
    hostDirectives: DAY_CALENDAR_PRIMITIVES.prevButton,
    template: templates.prevButton,
})
export class MultipleCalendarPrevButton extends DayCalendarPrevButtonPart {
    readonly slot = "multiple-calendar";
}

@Component({
    selector: "[fuiMultipleCalendarNextButton]",
    imports: [LucideChevronRight],
    hostDirectives: DAY_CALENDAR_PRIMITIVES.nextButton,
    template: templates.nextButton,
})
export class MultipleCalendarNextButton extends DayCalendarNextButtonPart {
    readonly slot = "multiple-calendar";
}

@Component({
    selector: "[fuiMultipleCalendarCell]",
    hostDirectives: DAY_CALENDAR_PRIMITIVES.cell,
    template: templates.cell,
})
export class MultipleCalendarCell extends DayCalendarCellPart {
    readonly slot = "multiple-calendar";
}

@Component({
    selector: "[fuiMultipleCalendarRow]",
    imports: [MultipleCalendarCell],
    hostDirectives: DAY_CALENDAR_PRIMITIVES.row,
    template: templates.row,
})
export class MultipleCalendarRow extends CalendarRowPart {
    readonly slot = "multiple-calendar";
}

@Component({
    selector: "[fuiMultipleCalendarGridBody]",
    imports: [MultipleCalendarRow],
    hostDirectives: DAY_CALENDAR_PRIMITIVES.gridBody,
    template: templates.gridBody,
})
export class MultipleCalendarGridBody extends CalendarGridBodyPart {
    readonly slot = "multiple-calendar";
}

@Component({
    selector: "[fuiMultipleCalendarHeaderCell]",
    hostDirectives: DAY_CALENDAR_PRIMITIVES.headerCell,
    template: templates.headerCell,
})
export class MultipleCalendarHeaderCell extends CalendarHeaderCellPart {
    readonly slot = "multiple-calendar";
}

@Component({
    selector: "[fuiMultipleCalendarGridHeader]",
    imports: [MultipleCalendarHeaderCell],
    hostDirectives: DAY_CALENDAR_PRIMITIVES.gridHeader,
    template: templates.gridHeader,
})
export class MultipleCalendarGridHeader extends CalendarGridHeaderPart {
    readonly slot = "multiple-calendar";
}

@Component({
    selector: "[fuiMultipleCalendarGrid]",
    imports: [MultipleCalendarGridHeader, MultipleCalendarGridBody],
    hostDirectives: DAY_CALENDAR_PRIMITIVES.grid,
    template: templates.grid,
})
export class MultipleCalendarGrid extends CalendarGridPart {
    readonly slot = "multiple-calendar";
}

/** Template.Simple — the whole calendar from its Root's inputs: every visible month. */
@Component({
    selector: "[fuiMultipleCalendarTemplateSimple]",
    imports: [
        MultipleCalendarMonths,
        MultipleCalendarMonth,
        MultipleCalendarHeader,
        MultipleCalendarPrevButton,
        MultipleCalendarHeading,
        MultipleCalendarNextButton,
        MultipleCalendarGrid,
    ],
    hostDirectives: ROOT,
    host: { "data-slot": "multiple-calendar" },
    template: templates.pages,
})
export class MultipleCalendarTemplateSimple extends DayCalendarTemplatePart {}

/** MultipleCalendar's directives and components, for a component's `imports`. */
export const MULTIPLE_CALENDAR = [
    MultipleCalendarRoot,
    MultipleCalendarMonths,
    MultipleCalendarMonth,
    MultipleCalendarHeader,
    MultipleCalendarHeading,
    MultipleCalendarPrevButton,
    MultipleCalendarNextButton,
    MultipleCalendarGrid,
    MultipleCalendarGridHeader,
    MultipleCalendarHeaderCell,
    MultipleCalendarGridBody,
    MultipleCalendarRow,
    MultipleCalendarCell,
    MultipleCalendarTemplateSimple,
] as const;
