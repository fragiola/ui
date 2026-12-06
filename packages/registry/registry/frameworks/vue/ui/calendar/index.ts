import {
    type CalendarCellState,
    Calendar as CalendarPrimitive,
    type PlainDate,
    type Weekday,
} from "@fragiola/primitives-vue/calendar";
import { ChevronLeftIcon, ChevronRightIcon } from "@lucide/vue";
import {
    type Component,
    defineComponent,
    type FunctionalComponent,
    type HTMLAttributes,
    h,
    type PropType,
    type SlotsType,
    type VNode,
    type VNodeChild,
} from "vue";
import { clickable } from "#/atoms/clickable";
import { calendar } from "#/families/calendar";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";
import CalendarHeader from "./calendar-header.vue";
import CalendarMonth from "./calendar-month.vue";
import CalendarMonths from "./calendar-months.vue";
import CalendarRoot from "./calendar-root.vue";

// Calendar — a month grid for choosing one date, in Vue (React's:
// ui/calendar.tsx): the APG date grid's keyboard, RTL included, from
// Fragiola Primitives' Calendar; `visible-months` shows months side by side.
//
// The look is the `calendar` family's: each cell's state is a foundation
// member. `createDayCalendarParts` writes the parts once over an injected
// namespace: RangeCalendar and MultipleCalendar have the same parts with
// their own Root, and `renderCalendarCell` is the month and year grids' cell
// too. GridHeader, GridBody, Row and Grid default to the styled parts below
// them, so `<Calendar.Grid />` is a whole month; a part's scoped default slot
// (`{ weekday }`, `{ week }`, `{ date }`) replaces that default.
// Template.Simple is the whole calendar: a header and a grid per visible
// month, the page buttons on the outer ones.

/** The state a day, month or year cell shares (a day has `outsideMonth`). */
type CellState = Omit<CalendarCellState, "outsideMonth"> & {
    outsideMonth?: boolean;
};

const classProp = {
    class: {
        type: [String, Array, Object] as PropType<HTMLAttributes["class"]>,
        required: false,
    },
};

// Slots stay untyped: each is the primitive's, forwarded as it is.
const anySlots = Object as SlotsType<Record<string, unknown>>;

type SlotFunction = (scope?: unknown) => VNodeChild;

/**
 * Renders a cell (`td`) with the date's box inside it: the box gets the
 * foundation's attributes from the cell's state, the cell a range's band.
 * The primitive's own attributes stay on the `td` (its `#render` slot).
 */
function renderCalendarCell(
    slot: string,
    props: Record<string, unknown>,
    state: CellState,
    children: VNode,
): VNode {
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
    return h("td", props, [
        edge
            ? h("span", {
                  "aria-hidden": "true",
                  "data-slot": `${slot}-band`,
                  "data-edge": edge,
                  class: calendar.band(),
              })
            : null,
        !outside && state.rangePreview
            ? h("span", {
                  "aria-hidden": "true",
                  "data-slot": `${slot}-preview`,
                  class: calendar.preview(),
              })
            : null,
        h(
            "span",
            {
                "data-slot": `${slot}-item`,
                "data-checked": checked ? "" : undefined,
                "data-active":
                    state.today && !checked && !outside ? "" : undefined,
                "data-disabled": inert ? "" : undefined,
                "data-unavailable":
                    state.unavailable && !outside ? "" : undefined,
                "data-outside-month": outside ? "" : undefined,
                class: cn(
                    calendar.item(),
                    // the hover only where a press chooses: a chosen box
                    // keeps its `ring` under the pointer
                    inert || checked ? undefined : foundation.hover(),
                ),
            },
            [children],
        ),
    ]);
}

/** The parts every day calendar shares (Calendar, RangeCalendar, MultipleCalendar). */
type DayCalendarNamespace = Record<
    | "Heading"
    | "PrevButton"
    | "NextButton"
    | "Grid"
    | "GridHeader"
    | "HeaderCell"
    | "GridBody"
    | "Row"
    | "Cell",
    Component
>;

/** The calendar's frame, shared by every calendar root (`calendar.root`). */
function calendarRootClass(className?: unknown): string {
    return cn(calendar.root(), className as string);
}

/** A page button's look: a small icon button at the header's inline end. */
function pageButtonClass(side: "prev" | "next", className: unknown) {
    return cn(
        clickable({ variant: "icon", shape: "square", size: "sm" }),
        foundation.secondary(),
        foundation.disabled(),
        calendar[side](),
        className as string,
    );
}

/** The page buttons' icons: a chevron that points the reading way. */
const PageIcon: FunctionalComponent<{ side: "prev" | "next" }> = (props) =>
    h(props.side === "prev" ? ChevronLeftIcon : ChevronRightIcon, {
        "aria-hidden": "true",
        class: "rtl:rotate-180",
    });
PageIcon.props = ["side"];

/** A part over `primitive`: its data-slot, its classes, the slots it is given. */
function part(
    name: string,
    primitive: Component,
    marks: () => Record<string, unknown>,
    classes: (className: unknown) => string | undefined,
    slots?: (given: Record<string, unknown>) => Record<string, unknown>,
) {
    return defineComponent({
        name,
        props: classProp,
        slots: anySlots,
        setup(props, context) {
            return () =>
                h(
                    primitive,
                    { ...marks(), class: classes(props.class) },
                    slots
                        ? slots(context.slots as Record<string, unknown>)
                        : context.slots,
                );
        },
    });
}

/**
 * The styled parts of a day calendar over its namespace. `slot` names its
 * `data-slot`s (`calendar`, `range-calendar`, `multiple-calendar`).
 */
function createDayCalendarParts(N: DayCalendarNamespace, slot: string) {
    const Heading = part(
        "CalendarHeading",
        N.Heading,
        () => ({ "data-slot": `${slot}-heading` }),
        (className) => cn(calendar.heading(), className as string),
    );

    const pageButton = (side: "prev" | "next") =>
        part(
            side === "prev" ? "CalendarPrevButton" : "CalendarNextButton",
            side === "prev" ? N.PrevButton : N.NextButton,
            () => ({
                "data-slot": `${slot}-${side}-button`,
                "aria-label": side === "prev" ? "Previous month" : "Next month",
            }),
            (className) => pageButtonClass(side, className),
            (given) => ({
                ...given,
                default: given.default ?? (() => [h(PageIcon, { side })]),
            }),
        );

    const PrevButton = pageButton("prev");
    const NextButton = pageButton("next");

    const HeaderCell = part(
        "CalendarHeaderCell",
        N.HeaderCell,
        () => ({ "data-slot": `${slot}-header-cell` }),
        (className) => cn(calendar.headerCell(), className as string),
    );

    const GridHeader = part(
        "CalendarGridHeader",
        N.GridHeader,
        () => ({ "data-slot": `${slot}-grid-header` }),
        (className) => cn(className as string) || undefined,
        (given) => ({
            ...given,
            default:
                given.default ??
                ((scope: { weekday: Weekday }) => [
                    h(HeaderCell, {
                        key: scope.weekday.index,
                        weekday: scope.weekday,
                    }),
                ]),
        }),
    );

    const Cell = part(
        "CalendarCell",
        N.Cell,
        () => ({ "data-slot": `${slot}-cell` }),
        (className) => cn(calendar.cell(), className as string),
        (given) => ({
            ...given,
            render: (scope: {
                props: Record<string, unknown>;
                state: CellState;
                children: VNode;
            }) => [
                renderCalendarCell(
                    slot,
                    scope.props,
                    scope.state,
                    scope.children,
                ),
            ],
        }),
    );

    const dateKey = (date: PlainDate | undefined) =>
        `${date?.year}-${date?.month}-${date?.day}`;

    const Row = part(
        "CalendarRow",
        N.Row,
        () => ({ "data-slot": `${slot}-row` }),
        (className) => cn(className as string) || undefined,
        (given) => ({
            ...given,
            default:
                given.default ??
                ((scope: { date: PlainDate }) => [
                    h(Cell, { key: dateKey(scope.date), date: scope.date }),
                ]),
        }),
    );

    const GridBody = part(
        "CalendarGridBody",
        N.GridBody,
        () => ({ "data-slot": `${slot}-grid-body` }),
        (className) => cn(className as string) || undefined,
        (given) => ({
            ...given,
            default:
                given.default ??
                ((scope: { week: PlainDate[] }) => [
                    h(Row, { key: dateKey(scope.week[0]), week: scope.week }),
                ]),
        }),
    );

    const Grid = part(
        "CalendarGrid",
        N.Grid,
        () => ({ "data-slot": `${slot}-grid` }),
        (className) => cn(calendar.grid(), className as string),
        (given) => ({
            ...given,
            default: given.default ?? (() => [h(GridHeader), h(GridBody)]),
        }),
    );

    /** Every visible month: a header and a grid each, the page buttons on the outer ones. */
    const Pages = defineComponent({
        name: "CalendarPages",
        props: { count: { type: Number, default: 1 } },
        setup(props) {
            return () => {
                const count = Math.max(1, props.count);
                return h(CalendarMonths, null, {
                    default: () =>
                        Array.from({ length: count }, (_, offset) =>
                            h(
                                CalendarMonth,
                                { key: offset },
                                {
                                    default: () => [
                                        h(CalendarHeader, null, {
                                            default: () => [
                                                offset === 0
                                                    ? h(PrevButton)
                                                    : null,
                                                h(Heading, { offset }),
                                                offset === count - 1
                                                    ? h(NextButton)
                                                    : null,
                                            ],
                                        }),
                                        h(Grid, { offset }),
                                    ],
                                },
                            ),
                        ),
                });
            };
        },
    });

    return {
        Months: CalendarMonths,
        Month: CalendarMonth,
        Header: CalendarHeader,
        Heading,
        PrevButton,
        NextButton,
        Grid,
        GridHeader,
        HeaderCell,
        GridBody,
        Row,
        Cell,
        Pages,
    };
}

/**
 * A calendar's Template.Simple over its Root and its Pages: every visible
 * month, then the consumer's content. Every attribute (`v-model:value`,
 * `class`, …) goes to the Root.
 */
function simpleTemplate(name: string, Root: Component, Pages: Component) {
    return defineComponent({
        name,
        props: { visibleMonths: { type: Number, default: undefined } },
        slots: anySlots,
        setup(props, { slots }) {
            return () =>
                h(
                    Root,
                    { visibleMonths: props.visibleMonths },
                    {
                        default: () => [
                            h(Pages, { count: props.visibleMonths }),
                            (slots.default as SlotFunction | undefined)?.(),
                        ],
                    },
                );
        },
    });
}

const parts = createDayCalendarParts(CalendarPrimitive, "calendar");

const { Pages: _pages, ...dayParts } = parts;

export const Calendar = {
    Root: CalendarRoot,
    ...dayParts,
    Template: {
        Simple: simpleTemplate(
            "CalendarTemplateSimple",
            CalendarRoot,
            parts.Pages,
        ),
    },
};

// What the other calendars build on (range-calendar, multiple-calendar,
// month-calendar and the pickers), in one export.
export const calendarParts = {
    create: createDayCalendarParts,
    renderCell: renderCalendarCell,
    rootClass: calendarRootClass,
    pageButtonClass,
    PageIcon,
    Months: CalendarMonths,
    Month: CalendarMonth,
    Header: CalendarHeader,
};

export type { CellState, DayCalendarNamespace };
