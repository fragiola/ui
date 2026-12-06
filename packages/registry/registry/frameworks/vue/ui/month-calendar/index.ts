import { MonthCalendar as MonthCalendarPrimitive } from "@fragiola/primitives-vue/month-calendar";
import {
    type Component,
    defineComponent,
    type HTMLAttributes,
    h,
    type PropType,
    type SlotsType,
    type VNode,
} from "vue";
import { calendar } from "#/families/calendar";
import { cn } from "#/lib/cn";
import { type CellState, calendarParts } from "#/ui/calendar";
import Root from "./month-calendar-root.vue";

// MonthCalendar — one month in a page of the 12 months of a year, in Vue
// (React's: ui/month-calendar.tsx): the arrows move by a month, Up and Down
// by a row (`columns`, 3 by default), Page Up and Down by a year.
//
// `createMonthCalendarParts` writes the parts once over an injected
// namespace: YearCalendar, MonthRangeCalendar and YearRangeCalendar have the
// same parts with their own Root (and labels). A cell is the Calendar's
// (`calendarParts.renderCell`): the same box, the same states and the same
// range band, in a wider `monthCell`. A page has no outside cells.

/** The parts every month and year calendar shares. */
type MonthCalendarNamespace = Record<
    | "Heading"
    | "PrevButton"
    | "NextButton"
    | "Grid"
    | "GridBody"
    | "Row"
    | "Cell",
    Component
>;

type Item = { year: number; month?: number };

const key = (item: Item | undefined) =>
    item ? `${item.year}-${item.month ?? 0}` : "row";

const classProp = {
    class: {
        type: [String, Array, Object] as PropType<HTMLAttributes["class"]>,
        required: false,
    },
};

// Slots stay untyped: each is the primitive's, forwarded as it is.
const anySlots = Object as SlotsType<Record<string, unknown>>;

type Slots = Record<string, unknown>;

/** A part over `primitive`: its data-slot, its classes, the slots it is given. */
function part(
    name: string,
    primitive: Component,
    marks: () => Record<string, unknown>,
    classes: (className: unknown) => string | undefined,
    slots?: (given: Slots) => Slots,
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
                    slots ? slots(context.slots as Slots) : context.slots,
                );
        },
    });
}

/**
 * The styled parts of a month or year calendar over its namespace. `slot`
 * names its `data-slot`s; `page` names what a page button moves ("year",
 * "years").
 */
function createMonthCalendarParts(
    N: MonthCalendarNamespace,
    slot: string,
    page: { prev: string; next: string },
) {
    const Heading = part(
        "MonthCalendarHeading",
        N.Heading,
        () => ({ "data-slot": `${slot}-heading` }),
        (className) => cn(calendar.heading(), className as string),
    );

    const pageButton = (side: "prev" | "next") =>
        part(
            side === "prev"
                ? "MonthCalendarPrevButton"
                : "MonthCalendarNextButton",
            side === "prev" ? N.PrevButton : N.NextButton,
            () => ({
                "data-slot": `${slot}-${side}-button`,
                "aria-label": page[side],
            }),
            (className) => calendarParts.pageButtonClass(side, className),
            (given) => ({
                ...given,
                default:
                    given.default ??
                    (() => [h(calendarParts.PageIcon, { side })]),
            }),
        );

    const PrevButton = pageButton("prev");
    const NextButton = pageButton("next");

    const Cell = part(
        "MonthCalendarCell",
        N.Cell,
        () => ({ "data-slot": `${slot}-cell` }),
        (className) => cn(calendar.monthCell(), className as string),
        (given) => ({
            ...given,
            render: (scope: {
                props: Record<string, unknown>;
                state: CellState;
                children: VNode;
            }) => [
                calendarParts.renderCell(
                    slot,
                    scope.props,
                    scope.state,
                    scope.children,
                ),
            ],
        }),
    );

    const Row = part(
        "MonthCalendarRow",
        N.Row,
        () => ({ "data-slot": `${slot}-row` }),
        (className) => cn(className as string) || undefined,
        (given) => ({
            ...given,
            default:
                given.default ??
                ((scope: { item: Item }) => [
                    h(Cell, { key: key(scope.item), value: scope.item }),
                ]),
        }),
    );

    const GridBody = part(
        "MonthCalendarGridBody",
        N.GridBody,
        () => ({ "data-slot": `${slot}-grid-body` }),
        (className) => cn(className as string) || undefined,
        (given) => ({
            ...given,
            default:
                given.default ??
                ((scope: { row: Item[] }) => [
                    h(Row, { key: key(scope.row[0]), row: scope.row }),
                ]),
        }),
    );

    const Grid = part(
        "MonthCalendarGrid",
        N.Grid,
        () => ({ "data-slot": `${slot}-grid` }),
        (className) => cn(calendar.grid(), className as string),
        (given) => ({
            ...given,
            default: given.default ?? (() => [h(GridBody)]),
        }),
    );

    /** The page: its header and its grid. */
    const Page = defineComponent({
        name: "MonthCalendarPage",
        setup() {
            return () =>
                h(calendarParts.Month, null, {
                    default: () => [
                        h(calendarParts.Header, null, {
                            default: () => [
                                h(PrevButton),
                                h(Heading),
                                h(NextButton),
                            ],
                        }),
                        h(Grid),
                    ],
                });
        },
    });

    return {
        Header: calendarParts.Header,
        Heading,
        PrevButton,
        NextButton,
        Grid,
        GridBody,
        Row,
        Cell,
        Page,
    };
}

/** A month or year calendar's Template.Simple: its Root with its page, then the consumer's content. */
function pageTemplate(name: string, CalendarRoot: Component, Page: Component) {
    return defineComponent({
        name,
        slots: Object as SlotsType<{ default?: () => unknown }>,
        setup(_, { slots }) {
            return () =>
                h(CalendarRoot, null, {
                    default: () => [h(Page), slots.default?.()],
                });
        },
    });
}

const parts = createMonthCalendarParts(
    MonthCalendarPrimitive,
    "month-calendar",
    {
        prev: "Previous year",
        next: "Next year",
    },
);

const { Page: _page, ...monthParts } = parts;

export const MonthCalendar = {
    Root,
    ...monthParts,
    Template: {
        Simple: pageTemplate("MonthCalendarTemplateSimple", Root, parts.Page),
    },
};

// What the year and range calendars build on, in one export.
export const monthCalendarParts = {
    create: createMonthCalendarParts,
};
