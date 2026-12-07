import {
    Component,
    computed,
    Directive,
    inject,
    input,
    type Signal,
} from "@angular/core";
import {
    CALENDAR as CALENDAR_STATE,
    CalendarCell as CalendarCellPrimitive,
    type CalendarCellState,
    CalendarGridBody as CalendarGridBodyPrimitive,
    CalendarGridHeader as CalendarGridHeaderPrimitive,
    CalendarGrid as CalendarGridPrimitive,
    CalendarHeaderCell as CalendarHeaderCellPrimitive,
    CalendarHeading as CalendarHeadingPrimitive,
    CalendarNextButton as CalendarNextButtonPrimitive,
    CalendarPrevButton as CalendarPrevButtonPrimitive,
    CalendarRoot as CalendarRootPrimitive,
    CalendarRow as CalendarRowPrimitive,
    type PlainDate,
} from "@fragiola/primitives-angular/calendar";
import { LucideChevronLeft, LucideChevronRight } from "@lucide/angular";
import { clickable } from "#/atoms/clickable";
import { calendar } from "#/families/calendar";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";

// Calendar — a month grid for choosing one date, in Angular (React's:
// ui/calendar.tsx): the APG date grid's keyboard, RTL included, from
// Fragiola Primitives' Calendar; `visibleMonths` shows months side by side.
//
// The look is the `calendar` family's: each cell's state is a foundation
// member. React's `createDayCalendarParts(N, slot)` writes the parts once
// over a namespace; Angular compiles its directives ahead of time, so no
// function can return them: the factory is this file's part classes
// (`CalendarHeadingPart`, `DayCalendarCellPart`, …), each holding a part's
// look and its `data-slot` from the namespace's `slot`, and the templates of
// the parts that render markup (`calendarTemplates(prefix)`). Calendar,
// RangeCalendar and MultipleCalendar each declare one directive per part,
// extending them over Fragiola Primitives' shared calendar parts; the month
// and year calendars reuse the cell (`CalendarCellPart`, its template) and
// the page buttons' look.
//
//   <div fuiCalendarRoot [(value)]="date">     the calendar (calendar.root)
//     <div fuiCalendarMonths>                  the visible months side by side
//       <div fuiCalendarMonth>                 one of them
//         <div fuiCalendarHeader>              the heading between the page buttons
//           <button fuiCalendarPrevButton></button>   a chevron unless given content
//           <h2 fuiCalendarHeading></h2>       the month and year unless given content
//           <button fuiCalendarNextButton></button>
//         </div>
//         <table fuiCalendarGrid></table>      a whole month: GridHeader, GridBody,
//       </div>                                 Row and Cell are its defaults
//     </div>
//   </div>
//
//   <div fuiCalendarTemplateSimple [(value)]="date" [visibleMonths]="2"></div>
//                                              the whole calendar: a header and a grid per
//                                              visible month, the page buttons on the outer ones

/** What a consumer's `class` may be: what cn() takes. */
export type ClassValue = Parameters<typeof cn>[number];

/** The state a day, month or year cell shares (a day has `outsideMonth`). */
export type CellState = Omit<CalendarCellState, "outsideMonth"> & {
    outsideMonth?: boolean;
};

/** The attributes and classes a cell's band, preview and item take from its state. */
export type CellMarks = {
    edge: "start" | "end" | "middle" | undefined;
    preview: boolean;
    checked: "" | null;
    active: "" | null;
    disabled: "" | null;
    unavailable: "" | null;
    outside: "" | null;
    item: string;
};

/**
 * A cell's marks (React's `renderCalendarCell`): the date's box gets the
 * foundation's attributes from the cell's state, the cell a range's band.
 */
export function calendarCellMarks(state: CellState): CellMarks {
    const outside = state.outsideMonth === true;
    const end = state.rangeStart || state.rangeEnd;
    const checked = !outside && (end || (state.selected && !state.inRange));
    const inert = outside || state.disabled || state.unavailable;
    const edge =
        outside || !state.inRange || (state.rangeStart && state.rangeEnd)
            ? undefined
            : state.rangeStart
              ? "start"
              : state.rangeEnd
                ? "end"
                : "middle";
    return {
        edge,
        preview: !outside && state.rangePreview,
        checked: checked ? "" : null,
        active: state.today && !checked && !outside ? "" : null,
        disabled: inert ? "" : null,
        unavailable: state.unavailable && !outside ? "" : null,
        outside: outside ? "" : null,
        item: cn(
            calendar.item(),
            // the hover only where a press chooses: a chosen box keeps its
            // `ring` under the pointer
            inert || checked ? undefined : foundation.hover(),
        ),
    };
}

/** The calendar's frame, shared by every calendar root (`calendar.root`). */
export function calendarRootClass(className?: ClassValue): string {
    return cn(calendar.root(), className);
}

/** A page button's look: a small icon button at the header's inline end. */
export function pageButtonClass(side: "prev" | "next"): string {
    return cn(
        clickable({ variant: "icon", shape: "square", size: "sm" }),
        foundation.secondary(),
        foundation.disabled(),
        calendar[side](),
    );
}

/** A date's key (`2026-11-24`), for `@for`'s `track`. */
export function dateKey(date: PlainDate | undefined): string {
    return `${date?.year}-${date?.month}-${date?.day}`;
}

/** The inputs and outputs each day calendar part forwards to its primitive. */
export const CALENDAR_INPUTS = {
    root: [
        "value",
        "defaultValue",
        "min",
        "max",
        "isDateUnavailable",
        "locale",
        "firstDayOfWeek",
        "visibleMonths",
        "calendar",
        "disabled",
        "readOnly",
    ],
    rootOutputs: ["valueChange", "valueChangeDetails"],
};

// ─── The parts ──────────────────────────────────────────────────────────────

/** A styled part: the consumer's `class` merged with the part's own. */
@Directive({ host: { "[class]": "classes()" } })
export abstract class CalendarStyledPart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected abstract readonly own: ClassValue;
    protected readonly classes = computed(() => cn(this.own, this.userClass()));
}

/** A part named after its namespace: `slot` is its `data-slot`s' prefix (`range-calendar`). */
@Directive()
export abstract class CalendarSlotPart extends CalendarStyledPart {
    abstract readonly slot: string;
}

/** A calendar's Root: the calendar's frame. Its `data-slot` is the item's own. */
@Directive()
export abstract class CalendarRootPart extends CalendarStyledPart {
    protected readonly own: ClassValue = "";
    protected override readonly classes = computed(() =>
        calendarRootClass(this.userClass()),
    );
}

/**
 * A day calendar's Template.Simple: its Root with every visible month (the
 * root's state's `visibleMonths`, a bound picker's included), then the
 * consumer's content.
 */
@Directive()
export abstract class DayCalendarTemplatePart extends CalendarRootPart {
    readonly #state = inject(CALENDAR_STATE);
    readonly offsets = computed(() =>
        Array.from({ length: this.#state.visibleMonths() }, (_, i) => i),
    );
}

/** Months — the visible months side by side. */
@Directive({ host: { "data-slot": "calendar-months" } })
export abstract class CalendarMonthsPart extends CalendarStyledPart {
    protected readonly own: ClassValue = calendar.months();
}

/** Month — one visible month: its header and its grid. */
@Directive({ host: { "data-slot": "calendar-month" } })
export abstract class CalendarMonthPart extends CalendarStyledPart {
    protected readonly own: ClassValue = calendar.month();
}

/** Header — the heading between the page buttons. */
@Directive({ host: { "data-slot": "calendar-header" } })
export abstract class CalendarHeaderPart extends CalendarStyledPart {
    protected readonly own: ClassValue = calendar.header();
}

/** Heading — what a page shows; `text` unless the consumer gives content. */
@Directive({ host: { "[attr.data-slot]": "slot + '-heading'" } })
export abstract class CalendarHeadingPart extends CalendarSlotPart {
    protected readonly own: ClassValue = calendar.heading();
    abstract readonly text: Signal<string>;
}

/** A day calendar's Heading: the month and year of its `offset`. */
@Directive()
export abstract class DayCalendarHeadingPart extends CalendarHeadingPart {
    readonly text = inject(CalendarHeadingPrimitive).month;
}

/**
 * A page button: a small icon button, named `label` unless the consumer
 * names it (`aria-label`), a chevron unless given content.
 */
@Directive({ host: { "[attr.aria-label]": "ariaLabel() ?? label" } })
export abstract class CalendarPageButtonPart extends CalendarSlotPart {
    readonly ariaLabel = input<string | undefined>(undefined, {
        alias: "aria-label",
    });
    abstract readonly label: string;
}

@Directive({ host: { "[attr.data-slot]": "slot + '-prev-button'" } })
export abstract class CalendarPrevButtonPart extends CalendarPageButtonPart {
    protected readonly own: ClassValue = pageButtonClass("prev");
}

@Directive({ host: { "[attr.data-slot]": "slot + '-next-button'" } })
export abstract class CalendarNextButtonPart extends CalendarPageButtonPart {
    protected readonly own: ClassValue = pageButtonClass("next");
}

/** A day calendar's PrevButton: the previous page of months. */
@Directive()
export abstract class DayCalendarPrevButtonPart extends CalendarPrevButtonPart {
    readonly label = "Previous month";
}

/** A day calendar's NextButton: the next page of months. */
@Directive()
export abstract class DayCalendarNextButtonPart extends CalendarNextButtonPart {
    readonly label = "Next month";
}

/** Grid — one month's table; GridHeader and GridBody unless given content. */
@Directive({ host: { "[attr.data-slot]": "slot + '-grid'" } })
export abstract class CalendarGridPart extends CalendarSlotPart {
    protected readonly own: ClassValue = calendar.grid();
}

/** GridHeader — the weekdays' row; a HeaderCell per weekday unless given content. */
@Directive({ host: { "[attr.data-slot]": "slot + '-grid-header'" } })
export abstract class CalendarGridHeaderPart extends CalendarSlotPart {
    protected readonly own: ClassValue = "";
    readonly weekdays = inject(CalendarGridHeaderPrimitive).weekdays;
}

/** HeaderCell — a weekday's short name, secondary text. */
@Directive({ host: { "[attr.data-slot]": "slot + '-header-cell'" } })
export abstract class CalendarHeaderCellPart extends CalendarSlotPart {
    protected readonly own: ClassValue = calendar.headerCell();
    readonly #cell = inject(CalendarHeaderCellPrimitive);
    readonly text = computed(() => this.#cell.weekday().short);
}

/** GridBody — the six weeks; a Row per week unless given content. */
@Directive({ host: { "[attr.data-slot]": "slot + '-grid-body'" } })
export abstract class CalendarGridBodyPart extends CalendarSlotPart {
    protected readonly own: ClassValue = "";
    readonly weeks = inject(CalendarGridBodyPrimitive).weeks;
    readonly key = dateKey;
}

/** Row — one week; a Cell per date of `week` unless given content. */
@Directive({ host: { "[attr.data-slot]": "slot + '-row'" } })
export abstract class CalendarRowPart extends CalendarSlotPart {
    protected readonly own: ClassValue = "";
    /** The week's dates (React's `week`), for the default cells. */
    readonly week = input<PlainDate[]>([]);
    readonly key = dateKey;
}

/**
 * A cell (`td`, the focus target and the range's ground) with the date's box
 * inside it: the box carries the foundation's attributes from the cell's
 * state, a range's band and preview sit behind it. The day, month and year
 * grids share it.
 */
@Directive()
export abstract class CalendarCellPart extends CalendarSlotPart {
    protected abstract readonly state: Signal<CellState>;
    /** The cell's content unless the consumer gives some. */
    abstract readonly text: Signal<string>;
    readonly marks = computed(() => calendarCellMarks(this.state()));
    readonly band = calendar.band();
    readonly preview = calendar.preview();
}

/** A day calendar's Cell: one date of the grid. */
@Directive({ host: { "[attr.data-slot]": "slot + '-cell'" } })
export abstract class DayCalendarCellPart extends CalendarCellPart {
    protected readonly own: ClassValue = calendar.cell();
    readonly #cell = inject(CalendarCellPrimitive);
    protected readonly state: Signal<CellState> = this.#cell.state;
    readonly text = this.#cell.dayNumber;
}

/**
 * The templates of the parts that render markup, for a namespace's
 * directives (`Calendar` → `fuiCalendarRow`, `RangeCalendar` →
 * `fuiRangeCalendarRow`, …): each part renders its default children unless
 * the consumer gives its own (`<ng-content>`'s fallback).
 */
export function calendarTemplates(prefix: string) {
    return {
        heading: `<ng-content>{{ text() }}</ng-content>`,
        prevButton: `<ng-content><svg lucideChevronLeft aria-hidden="true" class="rtl:rotate-180"></svg></ng-content>`,
        nextButton: `<ng-content><svg lucideChevronRight aria-hidden="true" class="rtl:rotate-180"></svg></ng-content>`,
        headerCell: `<ng-content>{{ text() }}</ng-content>`,
        cell: `@if (marks().edge; as edge) {<span aria-hidden="true" [attr.data-slot]="slot + '-band'" [attr.data-edge]="edge" [class]="band"></span>}@if (marks().preview) {<span aria-hidden="true" [attr.data-slot]="slot + '-preview'" [class]="preview"></span>}<span [attr.data-slot]="slot + '-item'" [attr.data-checked]="marks().checked" [attr.data-active]="marks().active" [attr.data-disabled]="marks().disabled" [attr.data-unavailable]="marks().unavailable" [attr.data-outside-month]="marks().outside" [class]="marks().item"><ng-content>{{ text() }}</ng-content></span>`,
        row: `<ng-content>@for (date of week(); track key(date)) {<td fui${prefix}Cell [date]="date"></td>}</ng-content>`,
        gridBody: `<ng-content>@for (week of weeks(); track key(week[0])) {<tr fui${prefix}Row [week]="week"></tr>}</ng-content>`,
        gridHeader: `<ng-content><tr>@for (weekday of weekdays(); track weekday.index) {<th fui${prefix}HeaderCell [weekday]="weekday"></th>}</tr></ng-content>`,
        grid: `<ng-content><thead fui${prefix}GridHeader></thead><tbody fui${prefix}GridBody></tbody></ng-content>`,
        pages: `<div fui${prefix}Months>@for (offset of offsets(); track offset) {<div fui${prefix}Month><div fui${prefix}Header>@if ($first) {<button fui${prefix}PrevButton></button>}<h2 fui${prefix}Heading [offset]="offset"></h2>@if ($last) {<button fui${prefix}NextButton></button>}</div><table fui${prefix}Grid [offset]="offset"></table></div>}</div><ng-content />`,
    };
}

/** The primitive each day calendar part composes, with the inputs it forwards. */
export const DAY_CALENDAR_PRIMITIVES = {
    heading: [{ directive: CalendarHeadingPrimitive, inputs: ["offset"] }],
    prevButton: [CalendarPrevButtonPrimitive],
    nextButton: [CalendarNextButtonPrimitive],
    grid: [{ directive: CalendarGridPrimitive, inputs: ["offset"] }],
    gridHeader: [CalendarGridHeaderPrimitive],
    headerCell: [
        { directive: CalendarHeaderCellPrimitive, inputs: ["weekday"] },
    ],
    gridBody: [CalendarGridBodyPrimitive],
    row: [CalendarRowPrimitive],
    cell: [{ directive: CalendarCellPrimitive, inputs: ["date"] }],
};

// ─── Calendar ───────────────────────────────────────────────────────────────

const templates = calendarTemplates("Calendar");

/** Root — the calendar (`[(value)]`, `min`, `max`, `isDateUnavailable`, `visibleMonths`, `locale`, …). */
@Directive({
    selector: "[fuiCalendarRoot]",
    hostDirectives: [
        {
            directive: CalendarRootPrimitive,
            inputs: CALENDAR_INPUTS.root,
            outputs: CALENDAR_INPUTS.rootOutputs,
        },
    ],
    host: { "data-slot": "calendar" },
})
export class CalendarRoot extends CalendarRootPart {}

@Directive({ selector: "[fuiCalendarMonths]" })
export class CalendarMonths extends CalendarMonthsPart {}

@Directive({ selector: "[fuiCalendarMonth]" })
export class CalendarMonth extends CalendarMonthPart {}

@Directive({ selector: "[fuiCalendarHeader]" })
export class CalendarHeader extends CalendarHeaderPart {}

@Component({
    selector: "[fuiCalendarHeading]",
    hostDirectives: DAY_CALENDAR_PRIMITIVES.heading,
    template: templates.heading,
})
export class CalendarHeading extends DayCalendarHeadingPart {
    readonly slot = "calendar";
}

@Component({
    selector: "[fuiCalendarPrevButton]",
    imports: [LucideChevronLeft],
    hostDirectives: DAY_CALENDAR_PRIMITIVES.prevButton,
    template: templates.prevButton,
})
export class CalendarPrevButton extends DayCalendarPrevButtonPart {
    readonly slot = "calendar";
}

@Component({
    selector: "[fuiCalendarNextButton]",
    imports: [LucideChevronRight],
    hostDirectives: DAY_CALENDAR_PRIMITIVES.nextButton,
    template: templates.nextButton,
})
export class CalendarNextButton extends DayCalendarNextButtonPart {
    readonly slot = "calendar";
}

@Component({
    selector: "[fuiCalendarCell]",
    hostDirectives: DAY_CALENDAR_PRIMITIVES.cell,
    template: templates.cell,
})
export class CalendarCell extends DayCalendarCellPart {
    readonly slot = "calendar";
}

@Component({
    selector: "[fuiCalendarRow]",
    imports: [CalendarCell],
    hostDirectives: DAY_CALENDAR_PRIMITIVES.row,
    template: templates.row,
})
export class CalendarRow extends CalendarRowPart {
    readonly slot = "calendar";
}

@Component({
    selector: "[fuiCalendarGridBody]",
    imports: [CalendarRow],
    hostDirectives: DAY_CALENDAR_PRIMITIVES.gridBody,
    template: templates.gridBody,
})
export class CalendarGridBody extends CalendarGridBodyPart {
    readonly slot = "calendar";
}

@Component({
    selector: "[fuiCalendarHeaderCell]",
    hostDirectives: DAY_CALENDAR_PRIMITIVES.headerCell,
    template: templates.headerCell,
})
export class CalendarHeaderCell extends CalendarHeaderCellPart {
    readonly slot = "calendar";
}

@Component({
    selector: "[fuiCalendarGridHeader]",
    imports: [CalendarHeaderCell],
    hostDirectives: DAY_CALENDAR_PRIMITIVES.gridHeader,
    template: templates.gridHeader,
})
export class CalendarGridHeader extends CalendarGridHeaderPart {
    readonly slot = "calendar";
}

@Component({
    selector: "[fuiCalendarGrid]",
    imports: [CalendarGridHeader, CalendarGridBody],
    hostDirectives: DAY_CALENDAR_PRIMITIVES.grid,
    template: templates.grid,
})
export class CalendarGrid extends CalendarGridPart {
    readonly slot = "calendar";
}

/** Template.Simple — the whole calendar from its Root's inputs: every visible month. */
@Component({
    selector: "[fuiCalendarTemplateSimple]",
    imports: [
        CalendarMonths,
        CalendarMonth,
        CalendarHeader,
        CalendarPrevButton,
        CalendarHeading,
        CalendarNextButton,
        CalendarGrid,
    ],
    hostDirectives: [
        {
            directive: CalendarRootPrimitive,
            inputs: CALENDAR_INPUTS.root,
            outputs: CALENDAR_INPUTS.rootOutputs,
        },
    ],
    host: { "data-slot": "calendar" },
    template: templates.pages,
})
export class CalendarTemplateSimple extends DayCalendarTemplatePart {}

/** Calendar's directives and components, for a component's `imports`. */
export const CALENDAR = [
    CalendarRoot,
    CalendarMonths,
    CalendarMonth,
    CalendarHeader,
    CalendarHeading,
    CalendarPrevButton,
    CalendarNextButton,
    CalendarGrid,
    CalendarGridHeader,
    CalendarHeaderCell,
    CalendarGridBody,
    CalendarRow,
    CalendarCell,
    CalendarTemplateSimple,
] as const;
