import {
    Component,
    Directive,
    inject,
    input,
    type Signal,
} from "@angular/core";
import {
    MonthCalendarCell as MonthCalendarCellPrimitive,
    MonthCalendarGridBody as MonthCalendarGridBodyPrimitive,
    MonthCalendarGrid as MonthCalendarGridPrimitive,
    MonthCalendarHeading as MonthCalendarHeadingPrimitive,
    type MonthCalendarItem,
    MonthCalendarNextButton as MonthCalendarNextButtonPrimitive,
    MonthCalendarPrevButton as MonthCalendarPrevButtonPrimitive,
    MonthCalendarRoot as MonthCalendarRootPrimitive,
    MonthCalendarRow as MonthCalendarRowPrimitive,
} from "@fragiola/primitives-angular/month-calendar";
import { LucideChevronLeft, LucideChevronRight } from "@lucide/angular";
import { calendar } from "#/families/calendar";
import {
    CalendarCellPart,
    CalendarHeaderPart,
    CalendarMonth,
    CalendarNextButtonPart,
    CalendarPrevButtonPart,
    CalendarRootPart,
    CalendarSlotPart,
    type CellState,
    type ClassValue,
    calendarTemplates,
} from "#/ui/calendar";

// MonthCalendar — one month in a page of the 12 months of a year, in Angular
// (React's: ui/month-calendar.tsx): the arrows move by a month, Up and Down
// by a row (`columns`, 3 by default), Page Up and Down by a year.
//
// React's `createMonthCalendarParts(N, slot, page)` writes the parts once
// over a namespace; in Angular it is this file's part classes (each part's
// look and its `data-slot` from the namespace's `slot`) and the templates of
// the parts that render markup (`monthCalendarTemplates(prefix)`), which
// YearCalendar, MonthRangeCalendar and YearRangeCalendar extend over
// Fragiola Primitives' shared month calendar parts, with their own Root and
// page buttons' names (`label`).
//
// A cell is the Calendar's (`CalendarCellPart` and its template): the same
// box, the same states and the same range band, in a wider `monthCell`. A
// page has no outside cells.
//
//   <div fuiMonthCalendarRoot [(value)]="month">     `{ year, month }` or null
//     <div fuiMonthCalendarHeader>
//       <button fuiMonthCalendarPrevButton></button>  the previous year
//       <h2 fuiMonthCalendarHeading></h2>             the year unless given content
//       <button fuiMonthCalendarNextButton></button>
//     </div>
//     <table fuiMonthCalendarGrid></table>            the page: GridBody, Row and Cell
//   </div>                                            are its defaults
//
//   <div fuiMonthCalendarTemplateSimple [(value)]="month" [columns]="4"></div>

/** One month or year: a row key (`2026-11`, `2026-0`). */
function itemKey(item: MonthCalendarItem | undefined): string {
    return item ? `${item.year}-${"month" in item ? item.month : 0}` : "row";
}

/** The inputs and outputs every month and year calendar root forwards. */
export const MONTH_CALENDAR_INPUTS = {
    root: [
        "value",
        "defaultValue",
        "min",
        "max",
        "isUnavailable",
        "locale",
        "columns",
        "calendar",
        "disabled",
        "readOnly",
    ],
    rootOutputs: ["valueChange", "valueChangeDetails"],
};

/** The primitive each month calendar part composes, with the inputs it forwards. */
export const MONTH_CALENDAR_PRIMITIVES = {
    heading: [MonthCalendarHeadingPrimitive],
    prevButton: [MonthCalendarPrevButtonPrimitive],
    nextButton: [MonthCalendarNextButtonPrimitive],
    grid: [MonthCalendarGridPrimitive],
    gridBody: [MonthCalendarGridBodyPrimitive],
    row: [MonthCalendarRowPrimitive],
    cell: [{ directive: MonthCalendarCellPrimitive, inputs: ["value"] }],
};

// ─── The parts ──────────────────────────────────────────────────────────────

/** Heading — the year (a month calendar) or the page of years shown, unless given content. */
@Directive({ host: { "[attr.data-slot]": "slot + '-heading'" } })
export abstract class MonthCalendarHeadingPart extends CalendarSlotPart {
    protected readonly own: ClassValue = calendar.heading();
    readonly text = inject(MonthCalendarHeadingPrimitive).label;
}

/** PrevButton — the previous page; its name (`label`) is the namespace's. */
@Directive()
export abstract class MonthCalendarPrevButtonPart extends CalendarPrevButtonPart {}

/** NextButton — the next page; its name (`label`) is the namespace's. */
@Directive()
export abstract class MonthCalendarNextButtonPart extends CalendarNextButtonPart {}

/** Grid — the page's table; GridBody unless given content. */
@Directive({ host: { "[attr.data-slot]": "slot + '-grid'" } })
export abstract class MonthCalendarGridPart extends CalendarSlotPart {
    protected readonly own: ClassValue = calendar.grid();
}

/** GridBody — the page's rows; a Row per row unless given content. */
@Directive({ host: { "[attr.data-slot]": "slot + '-grid-body'" } })
export abstract class MonthCalendarGridBodyPart extends CalendarSlotPart {
    protected readonly own: ClassValue = "";
    readonly rows = inject(MonthCalendarGridBodyPrimitive).rows;
    readonly key = itemKey;
}

/** Row — `columns` items; a Cell per item of `row` unless given content. */
@Directive({ host: { "[attr.data-slot]": "slot + '-row'" } })
export abstract class MonthCalendarRowPart extends CalendarSlotPart {
    protected readonly own: ClassValue = "";
    /** The row's items (React's `row`), for the default cells. */
    readonly row = input<MonthCalendarItem[]>([]);
    readonly key = itemKey;
}

/** Cell — one month or year: the Calendar's cell in a wider `monthCell`. */
@Directive({ host: { "[attr.data-slot]": "slot + '-cell'" } })
export abstract class MonthCalendarCellPart extends CalendarCellPart {
    protected readonly own: ClassValue = calendar.monthCell();
    readonly #cell = inject(MonthCalendarCellPrimitive);
    protected readonly state: Signal<CellState> = this.#cell.state;
    readonly text = this.#cell.text;
}

/**
 * The templates of the parts that render markup, for a namespace's
 * directives (`MonthCalendar` → `fuiMonthCalendarRow`, …): the heading, the
 * page buttons and the cell are the Calendar's.
 */
export function monthCalendarTemplates(prefix: string) {
    return {
        row: `<ng-content>@for (item of row(); track key(item)) {<td fui${prefix}Cell [value]="item"></td>}</ng-content>`,
        gridBody: `<ng-content>@for (row of rows(); track key(row[0])) {<tr fui${prefix}Row [row]="row"></tr>}</ng-content>`,
        grid: `<ng-content><tbody fui${prefix}GridBody></tbody></ng-content>`,
        page: `<div fuiCalendarMonth><div fui${prefix}Header><button fui${prefix}PrevButton></button><h2 fui${prefix}Heading></h2><button fui${prefix}NextButton></button></div><table fui${prefix}Grid></table></div><ng-content />`,
    };
}

// ─── MonthCalendar ──────────────────────────────────────────────────────────

const shared = calendarTemplates("MonthCalendar");
const templates = monthCalendarTemplates("MonthCalendar");

const ROOT = [
    {
        directive: MonthCalendarRootPrimitive,
        inputs: MONTH_CALENDAR_INPUTS.root,
        outputs: MONTH_CALENDAR_INPUTS.rootOutputs,
    },
];

/** Root — the month calendar (`[(value)]`, `min`, `max`, `isUnavailable`, `columns`, `locale`, …). */
@Directive({
    selector: "[fuiMonthCalendarRoot]",
    hostDirectives: ROOT,
    host: { "data-slot": "month-calendar" },
})
export class MonthCalendarRoot extends CalendarRootPart {}

@Directive({ selector: "[fuiMonthCalendarHeader]" })
export class MonthCalendarHeader extends CalendarHeaderPart {}

@Component({
    selector: "[fuiMonthCalendarHeading]",
    hostDirectives: MONTH_CALENDAR_PRIMITIVES.heading,
    template: shared.heading,
})
export class MonthCalendarHeading extends MonthCalendarHeadingPart {
    readonly slot = "month-calendar";
}

@Component({
    selector: "[fuiMonthCalendarPrevButton]",
    imports: [LucideChevronLeft],
    hostDirectives: MONTH_CALENDAR_PRIMITIVES.prevButton,
    template: shared.prevButton,
})
export class MonthCalendarPrevButton extends MonthCalendarPrevButtonPart {
    readonly slot = "month-calendar";
    readonly label = "Previous year";
}

@Component({
    selector: "[fuiMonthCalendarNextButton]",
    imports: [LucideChevronRight],
    hostDirectives: MONTH_CALENDAR_PRIMITIVES.nextButton,
    template: shared.nextButton,
})
export class MonthCalendarNextButton extends MonthCalendarNextButtonPart {
    readonly slot = "month-calendar";
    readonly label = "Next year";
}

@Component({
    selector: "[fuiMonthCalendarCell]",
    hostDirectives: MONTH_CALENDAR_PRIMITIVES.cell,
    template: shared.cell,
})
export class MonthCalendarCell extends MonthCalendarCellPart {
    readonly slot = "month-calendar";
}

@Component({
    selector: "[fuiMonthCalendarRow]",
    imports: [MonthCalendarCell],
    hostDirectives: MONTH_CALENDAR_PRIMITIVES.row,
    template: templates.row,
})
export class MonthCalendarRow extends MonthCalendarRowPart {
    readonly slot = "month-calendar";
}

@Component({
    selector: "[fuiMonthCalendarGridBody]",
    imports: [MonthCalendarRow],
    hostDirectives: MONTH_CALENDAR_PRIMITIVES.gridBody,
    template: templates.gridBody,
})
export class MonthCalendarGridBody extends MonthCalendarGridBodyPart {
    readonly slot = "month-calendar";
}

@Component({
    selector: "[fuiMonthCalendarGrid]",
    imports: [MonthCalendarGridBody],
    hostDirectives: MONTH_CALENDAR_PRIMITIVES.grid,
    template: templates.grid,
})
export class MonthCalendarGrid extends MonthCalendarGridPart {
    readonly slot = "month-calendar";
}

/** Template.Simple — the whole month calendar from its Root's inputs: the year's page. */
@Component({
    selector: "[fuiMonthCalendarTemplateSimple]",
    imports: [
        CalendarMonth,
        MonthCalendarHeader,
        MonthCalendarPrevButton,
        MonthCalendarHeading,
        MonthCalendarNextButton,
        MonthCalendarGrid,
    ],
    hostDirectives: ROOT,
    host: { "data-slot": "month-calendar" },
    template: templates.page,
})
export class MonthCalendarTemplateSimple extends CalendarRootPart {}

/** MonthCalendar's directives and components, for a component's `imports`. */
export const MONTH_CALENDAR = [
    MonthCalendarRoot,
    MonthCalendarHeader,
    MonthCalendarHeading,
    MonthCalendarPrevButton,
    MonthCalendarNextButton,
    MonthCalendarGrid,
    MonthCalendarGridBody,
    MonthCalendarRow,
    MonthCalendarCell,
    MonthCalendarTemplateSimple,
] as const;
