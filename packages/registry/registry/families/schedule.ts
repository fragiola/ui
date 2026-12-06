// Family `schedule` — the event calendar (the root and its toolbar, the
// month's grid of days, the time grid's headers, all-day row, slot rows and
// columns, the list view, the events in each, "+N more", and the pieces of
// the opt-in features: the selected range, the drag preview, the resize
// handles, the now indicator and the business hours).
// Consumer: ui/event-calendar (the styled layer over @fragiola/calendar-react).
//
// Decisions in docs/architecture.md §2 (style families, tv with zero
// variants), §1 (palettes) and §5 (special components, S1–S8). The
// calendar's primitives are headless: every element names its part
// (`data-calendar-part`) and carries its state as data-* attributes, present
// or absent (`data-today`, `data-past`, `data-outside`, `data-weekend`,
// `data-disabled`, `data-focused`, `data-all-day`, `data-continues-before`,
// `data-continues-after`, `data-selected`, `data-dragging`, `data-grabbed`,
// `data-resizing`, `data-business-hours`, `data-edge`, `data-time`), plus
// ARIA (`aria-pressed` on a view button, `aria-current="date"` on today).
// Every member reads that state with Tailwind data variants — two
// exceptions read in React, from the parts' state: a drag preview from
// outside the calendar (`external`) and a selection still being drawn
// (`pending`), which no attribute marks.
//
// The name is `schedule`, not `calendar`: `families/calendar.tsx` is the date
// picker's grid, and the item is `event-calendar` beside the `calendar` item.
//
// ─── STRUCTURAL STYLE WINS ──────────────────────────────────────────────────
// The package places every event (a day grid's segment in its lane and over
// its days, a timed event at its fractions of the column), the selection
// and the drag preview (laid out as an event), the now indicator (its `top`)
// and the business hours (`top`, `height`); it makes the rows and the columns
// the containing blocks, holds a day's lanes (`min-block-size`) and lets
// presses through the columns' layer (`pointer-events`). No member sets those
// on them. What the package leaves to the app is set here: the grid's
// layout (flex rows, the time axis), the columns' layer laid over the slot
// rows (`absolute`, after the axis), the inline extent of the now indicator
// and the business hours (`inset-x-0`), and where a resize handle sits on
// its event's edge.
//
// The geometry the package reads is set from the spacing scale, so the
// density axis reaches it: a lane is `--spacing(5)` (`--calendar-lane-size`),
// two days' event areas are a day's padding and its rule apart
// (`--calendar-day-gap`), and the time axis is `--spacing(14)` wide
// (`--calendar-row-inset`, which the header row, the all-day row and the
// columns' layer start after; a month's week numbers take `--spacing(8)`).
//
// ─── PALETTES ───────────────────────────────────────────────────────────────
// A grid is a panel on the floor (`foundation.panel`), Data Grid's frame,
// ruled by `line` like `sheet`: a quiet grid. No member declares a palette
// but the now indicator (`palette-danger`'s line): the calendar paints from
// the palette in scope, so a palette class on the root re-tints the rules,
// the selection, the focus and every event that has none of its own. An
// event is a soft chip (the Badge's soft fill: `soft` behind `accent`), in
// the palette the app gives it per event — a palette class from the event
// part's className function (`palette-blue` for a calendar), never a colour:
// the layer adds no colour logic.
//
// ─── COMPARED WITH (S4) ─────────────────────────────────────────────────────
// - a day shares the date picker's cell states (families/calendar.tsx):
//   today is `foundation.current` on its number (the layer's DayNumber gives
//   it the foundation's `data-active`, as ui/calendar.tsx gives its item),
//   at the cell's `rounded-control`, and a day outside `validRange` is
//   `foundation.disabled`. A day outside the month differs on purpose: the
//   date picker disables it, but here it holds events and takes drops, so
//   only its number turns secondary;
// - the rules, the header's `soft` fill and type and the frame are `sheet`'s
//   (`border-palette-line`, `bg-palette-soft`, `foundation.panel`);
// - a day or a slot in the selected range is `foundation.selected` (`soft`),
//   a slot under the pointer `foundation.hoverRow` (half of `soft`, so a hover
//   never reads as selected), a focused day, slot or event
//   `foundation.focusInset` (the grid packs its cells);
// - an event is the Badge's soft chip (`soft` behind `accent`, `text-xs
//   font-medium`), `rounded-md` as a chip; a held event lifts like a tile
//   (`tile.item`'s `shadow-lg`) and dims where it was, since the drag
//   preview shows where it lands;
// - the drag preview is `tile.placeholder`'s dashed `ring` box over a
//   `ring/15` fill, solid for an event coming in from outside (Grid Layout's
//   `data-kind=drop`), at the event's `rounded-md`; the selection is
//   `graph.selectionBox`'s solid 1px `ring` box, dashed while drawn;
// - "+N more" is a ghost: secondary text, the `hover` fill;
// - the navigation is the registry's Clickable (outline), the view switch its
//   Segmented Control, a view button's pressed state `foundation.current`;
// - the resize handles do not use the `handle` family: its mark lines up
//   with a bar's orientation (`data-orientation`, `data-side`), and an
//   event's handle has only `data-edge`; a timed event's end shows a short
//   grip in `accent` while the event is hovered, a segment's edges only the
//   cursor.
//
// Namespace object: a single `schedule` export with all members.

import { tv } from "tailwind-variants";
import { foundation } from "./foundation";

// ─── ROOT AND TOOLBAR ───────────────────────────────────────────────────────

// The calendar: the toolbar above the view's grid, in a column. A default
// height (`h-160`) so a month shows before the app sizes it; the app's
// `h-*` or a flex layout replaces it. The lane height is set here, from the
// spacing scale (see the header).
const root = tv({
    base: `
        group/schedule flex h-160 min-h-0 w-full flex-col gap-3 text-sm
        text-palette-contrast [--calendar-lane-size:--spacing(5)]
    `,
});

// The toolbar of the layer's: the title, then the navigation and the view
// switch, wrapping on a narrow frame.
const toolbar = tv({ base: "flex flex-wrap items-center gap-2" });

// The view's title (a month, a week's days): the heading's weight, pushing
// the controls to the inline end.
const title = tv({
    base: "me-auto min-w-0 truncate text-lg font-semibold text-palette-contrast",
});

// The chevrons of Previous and Next point the reading direction's way.
const chevron = tv({ base: "rtl:rotate-180" });

// A view button: the Clickable it renders, pressed while its view is shown
// (`aria-pressed`, the foundation's `current`).
const viewButton = tv({ base: foundation.current() });

// ─── GRIDS ──────────────────────────────────────────────────────────────────

// A grid (a month, a time grid): a panel on the floor, Data Grid's frame,
// filling what the toolbar leaves. Two days' event areas are a day's padding
// on both sides and its rule apart. It names the group `schedule-grid`.
const grid = tv({
    base: [
        foundation.panel(),
        `
        group/schedule-grid flex min-h-0 flex-1 flex-col overflow-hidden
        [--calendar-day-gap:calc(--spacing(2)+1px)]
    `,
    ],
});

// A month: its rows scroll when a number of lanes (`dayMaxEvents`) makes them
// taller than the frame. A row's week number takes the inline start.
const dayGrid = tv({
    extend: grid,
    base: `
        overflow-y-auto [--calendar-row-inset:0px]
        has-data-[calendar-part=week-number]:[--calendar-row-inset:--spacing(8)]
    `,
});

// A week's, a day's or a `days` view's grid: the time axis on the inline start.
const timeGrid = tv({
    extend: grid,
    base: "[--calendar-row-inset:--spacing(14)]",
});

// The header row: `sheet`'s header (the `soft` fill, a `line` rule below),
// its cells after the row's inset. It keeps a scrollbar's gutter, so its
// columns line up with the scroller's.
const columnHeaders = tv({
    base: `
        flex shrink-0 overflow-hidden border-b border-palette-line
        bg-palette-soft ps-(--calendar-row-inset) [scrollbar-gutter:stable]
    `,
});

// A column's header: a weekday (a month) or a day (a time grid), secondary
// text at `sheet`'s header weight; today's in `contrast`.
const columnHeader = tv({
    base: [
        foundation.secondary(),
        `
        min-w-0 flex-1 basis-0 truncate px-2 py-1.5 text-center text-xs
        font-medium data-today:text-palette-contrast
    `,
    ],
});

// A month's row: as tall as its content at least, sharing what is left of
// the frame; a `line` rule between two.
const week = tv({
    base: "flex min-h-fit flex-1 border-b border-palette-line last:border-b-0",
});

// A row's week number, in the inset before its days.
const weekNumber = tv({
    base: [
        foundation.secondary(),
        "w-(--calendar-row-inset) shrink-0 pt-2 text-center text-xs tabular-nums",
    ],
});

// A day of a month or of the all-day row: a cell of the grid's roving focus,
// a `line` rule on its inline start (but the row's first). Selected, it is
// `soft`; outside `validRange`, disabled. While the calendar has business
// hours, a day without them sits on half of `soft`. It names the group
// `schedule-day`, which its number reads.
const day = tv({
    base: [
        foundation.focusInset(),
        foundation.selected(),
        foundation.disabled(),
        `
        group/schedule-day flex min-h-0 min-w-0 flex-1 basis-0 flex-col
        gap-0.5 border-s border-palette-line p-1 first:border-s-0
        transition-colors duration-150
        group-has-data-business-hours/schedule-grid:not-data-business-hours:not-data-selected:bg-palette-soft/50
    `,
    ],
});

// The top of a month's day: its number and its "+N more".
const dayHeader = tv({
    base: "flex min-h-6 items-center justify-between gap-1",
});

// A day's number: the date picker's item (the control's radius), today the
// foundation's `current`, a day outside the month secondary.
const dayNumber = tv({
    base: [
        foundation.current(),
        `
        flex size-6 shrink-0 items-center justify-center rounded-md
        text-xs tabular-nums
        group-data-outside/schedule-day:text-palette-accent/85
    `,
    ],
});

// A day's events: the room left in the day (the engine measures it for
// `dayMaxEvents: "auto"`).
const dayEvents = tv({ base: "min-h-0 flex-1" });

// A day's "+N more": a ghost, secondary text, the `hover` fill.
const more = tv({
    base: [
        foundation.focusInset(),
        foundation.hover(),
        foundation.secondary(),
        `
        min-w-0 shrink truncate rounded-sm px-1 text-xs font-medium
        transition-colors duration-150
    `,
    ],
});

// What "+N more" opens: the day's events, in a column.
const morePopover = tv({ base: "flex w-56 flex-col gap-1" });

// ─── EVENTS ─────────────────────────────────────────────────────────────────

// What every event shares: the Badge's soft chip in the event's palette, an
// item on the grid (`rounded-sm`, architecture §4 "Radius roles"),
// the inset focus ring, no text selection, lifted while held (`tile.item`'s
// `shadow-lg`) and dimmed where it was (to half, as DnD's placeholder and a
// dragged tree row). It names the group `schedule-event`
// (its resize handles read it).
const event = tv({
    base: [
        foundation.focusInset(),
        `
        group/schedule-event min-w-0 cursor-default overflow-hidden
        rounded-sm bg-palette-soft text-xs text-palette-accent select-none
        transition-[box-shadow,opacity] duration-150
        data-dragging:opacity-50 data-dragging:shadow-lg
        data-grabbed:opacity-50 data-grabbed:shadow-lg
        data-resizing:opacity-50 data-resizing:shadow-lg
    `,
    ],
});

// An event in a day grid (a month's row, the all-day row): one lane tall,
// a transparent block border keeping two lanes apart, square where it
// continues in the next row or came from the previous one.
const segment = tv({
    extend: event,
    base: `
        flex items-center gap-1 border-y border-transparent bg-clip-padding
        px-1.5 font-medium
        data-continues-before:rounded-s-none data-continues-after:rounded-e-none
    `,
});

// A timed event in its column: its title above its time, a hairline of the
// palette's `base` keeping overlapping events apart, square where it
// continues in the next column or came from the previous one.
const timeEvent = tv({
    extend: event,
    base: `
        flex flex-col gap-0.5 px-1.5 py-1 ring-1 ring-palette-base
        data-continues-before:rounded-t-none data-continues-after:rounded-b-none
    `,
});

// An event's title and its time (the layer's pieces).
const eventTitle = tv({ base: "min-w-0 truncate font-medium" });
const eventTime = tv({
    base: [foundation.secondary(), "min-w-0 truncate tabular-nums"],
});

// ─── TIME GRID ──────────────────────────────────────────────────────────────

// The all-day row: the axis's label, then a day per column, a `line` rule
// below; it keeps the scrollbar's gutter as the header row does.
const allDayRow = tv({
    base: `
        flex min-h-8 shrink-0 overflow-hidden border-b border-palette-line
        [scrollbar-gutter:stable]
    `,
});

// The all-day row's label, in the axis.
const allDayLabel = tv({
    base: [
        foundation.secondary(),
        "w-(--calendar-row-inset) shrink-0 self-center pe-2 text-end text-xs",
    ],
});

// The element that scrolls the slots.
const scroller = tv({
    base: "min-h-0 flex-1 overflow-y-auto [scrollbar-gutter:stable]",
});

// The box the slot rows and the columns' layer share (the layer's Body).
const body = tv({ base: "relative" });

// A slot row: a slot's height, from the spacing scale.
const slotRow = tv({ base: "flex h-8" });

// A slot row's label: the time on the rule above its row, secondary.
const slotLabel = tv({
    base: [
        foundation.secondary(),
        `
        w-(--calendar-row-inset) shrink-0 -translate-y-1.5 pe-2 text-end
        text-xs leading-none tabular-nums
    `,
    ],
});

// A slot: a cell of the grid's roving focus, ruled on its inline start and
// above (the half hours lighter). Selected it is `soft`, hovered half of it;
// while the calendar has business hours, a slot outside them sits on half
// of `soft`; outside `validRange`, disabled.
const slot = tv({
    base: [
        foundation.focusInset(),
        foundation.selected(),
        foundation.hoverRow(),
        foundation.disabled(),
        `
        min-w-0 flex-1 basis-0 border-s border-t border-palette-line
        transition-colors duration-150
        data-[time$=':30']:border-t-palette-line/50
        group-has-data-business-hours/schedule-grid:not-data-business-hours:not-data-selected:bg-palette-soft/50
    `,
    ],
});

// The columns' layer, laid over the slot rows after the axis (the package
// lets presses through it to the slots).
const columns = tv({
    base: "absolute inset-y-0 start-(--calendar-row-inset) end-0 flex",
});

// A day's column: an equal share of the layer.
const column = tv({ base: "min-w-0 flex-1 basis-0" });

// A day's timed events: the column but a gutter at its inline end, where a
// press still reaches the slots under it.
const columnEvents = tv({ base: "absolute inset-y-0 start-0 end-2" });

// ─── LIST ───────────────────────────────────────────────────────────────────

// A list view: a panel on the floor that scrolls its days.
const list = tv({
    base: [
        foundation.panel(),
        "flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto p-2",
    ],
});

// A list day's heading (the layer's ListHeading): secondary, sticking to the
// top while its events scroll under it.
const listHeading = tv({
    base: [
        foundation.secondary(),
        `
        sticky top-0 z-1 bg-palette-base px-2 pt-2 pb-1 text-xs font-medium
    `,
    ],
});

// A list day: its events in a column.
const listDay = tv({ base: "flex flex-col gap-1" });

// An event of a list day: the chip as a row, the time before the title. A
// row in a padded list, not an item on the grid: it keeps `rounded-md`.
const listEvent = tv({
    extend: event,
    base: "flex items-center gap-3 rounded-md px-3 py-2 text-sm",
});

// What an empty list shows: centred secondary text.
const empty = tv({
    base: [
        foundation.secondary(),
        "flex flex-1 items-center justify-center p-6 text-center",
    ],
});

// ─── FEATURES ───────────────────────────────────────────────────────────────

// The selected range (selection()): `graph.selectionBox`'s solid 1px `ring`
// box over a faint `ring` fill, at the event's radius; `pending` while it
// is drawn.
const selection = tv({
    base: `
        pointer-events-none rounded-sm border border-palette-ring
        bg-palette-ring/15
    `,
});
const pending = tv({ base: "border-dashed" });

// Where a moved, resized or dropped-in event lands (dragAndDrop(), resize(),
// externalDrop()): `tile.placeholder`'s dashed `ring` box, at the event's
// radius, with the event's type for what the app writes in it; `external`
// (solid) for an event coming in from outside.
const dragPreview = tv({
    base: `
        pointer-events-none flex flex-col overflow-hidden rounded-sm border-2
        border-dashed border-palette-ring bg-palette-ring/15 px-1.5 py-0.5
        text-xs font-medium text-palette-accent
    `,
});
const external = tv({ base: "border-solid" });

// A resize handle (resize()): a strip on its event's edge, the cursor its
// axis. A timed event's handles span its width at its top and bottom, and
// show a short grip while the event is hovered; a segment's span its height
// at its inline start and end, with no grip (wider than its 8px strip, it
// would overflow the segment, which clips it).
const resizeHandle = tv({
    base: `
        absolute z-1 touch-none
        group-data-[calendar-part=time-event]/schedule-event:inset-x-0
        group-data-[calendar-part=time-event]/schedule-event:h-2
        group-data-[calendar-part=time-event]/schedule-event:cursor-ns-resize
        group-data-[calendar-part=time-event]/schedule-event:data-[edge=start]:top-0
        group-data-[calendar-part=time-event]/schedule-event:data-[edge=end]:bottom-0
        group-data-[calendar-part=segment]/schedule-event:inset-y-0
        group-data-[calendar-part=segment]/schedule-event:w-2
        group-data-[calendar-part=segment]/schedule-event:cursor-ew-resize
        group-data-[calendar-part=segment]/schedule-event:data-[edge=start]:start-0
        group-data-[calendar-part=segment]/schedule-event:data-[edge=end]:end-0
        group-data-[calendar-part=segment]/schedule-event:after:hidden
        after:absolute after:inset-x-0 after:inset-y-0 after:m-auto after:h-1
        after:w-6 after:rounded-pill after:bg-palette-accent after:opacity-0
        after:transition-opacity after:duration-150
        group-data-[calendar-part=time-event]/schedule-event:group-hover/schedule-event:after:opacity-60
    `,
});

// The current time (nowIndicator()): `palette-danger`'s line across today's
// column, a dot at its inline start, over the events.
const nowIndicator = tv({
    base: `
        palette-danger pointer-events-none inset-x-0 z-2 h-0 border-t-2
        border-palette-base
        before:absolute before:-start-1 before:-top-[calc(1px+var(--spacing))]
        before:size-2 before:rounded-full before:bg-palette-base
    `,
});

// A day's business hours in its column (constraints()): the opening and
// the closing time as dashed `line` rules (the slots outside them are dimmed,
// see `slot`).
const businessHours = tv({
    base: `
        pointer-events-none inset-x-0 border-y border-dashed
        border-palette-line
    `,
});

export const schedule = {
    root,
    toolbar,
    title,
    chevron,
    viewButton,
    dayGrid,
    timeGrid,
    columnHeaders,
    columnHeader,
    week,
    weekNumber,
    day,
    dayHeader,
    dayNumber,
    dayEvents,
    more,
    morePopover,
    segment,
    timeEvent,
    eventTitle,
    eventTime,
    allDayRow,
    allDayLabel,
    scroller,
    body,
    slotRow,
    slotLabel,
    slot,
    columns,
    column,
    columnEvents,
    list,
    listHeading,
    listDay,
    listEvent,
    empty,
    selection,
    pending,
    dragPreview,
    external,
    resizeHandle,
    nowIndicator,
    businessHours,
};
