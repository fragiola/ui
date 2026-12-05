// Family `timeline` — a Gantt chart (the root, the scale header and its rows
// and cells, the task list's rows, cells and toggle, the timeline cell, the
// bars, their progress and the milestones, the links' layer and its links,
// the layer's list header, and the pieces of the opt-in features: the resize
// and progress handles and the drag preview, the link handles and the link
// being drawn, the baselines and the reorder's drop indicator).
// Consumer: ui/gantt (the styled layer over @fragiola/gantt-react).
//
// Decisions in docs/architecture.md §2 (style families, tv with zero
// variants), §1 (palettes) and §5 (special components, S1–S8). The chart's
// primitives are headless: every element names its part (`data-gantt-part`)
// and carries its state as data-* attributes, present or absent
// (`data-expanded`, `data-summary`, `data-milestone`, `data-readonly`,
// `data-focused`, `data-selected`, `data-critical`, `data-dragging`,
// `data-grabbed`, `data-refused`, `data-disabled`, `data-today`,
// `data-non-working`, `data-unit`, `data-edge`, `data-end`,
// `data-drop-position`). Every member reads that state with Tailwind data
// variants. Two states turn the part's palette (the critical path and a
// refused candidate are `palette-danger`): a palette class behind a variant
// compiles nothing, so the parts add `timeline.danger` from their state.
//
// ─── STRUCTURAL STYLE WINS ──────────────────────────────────────────────────
// The engine places every row (`top`, its block size: the model's
// `rowHeight`), every scale cell and bar on the inline axis (their start and
// inline size), the timeline cell's inline size, the progress's inline size,
// the links' layer, a baseline's inline extent, the drag preview and the
// drop indicator; it makes the list cells sticky at the inline start. No
// member sets those. What the engine leaves to the app is set here: a bar's
// and a baseline's place on the block axis inside the row (from the
// spacing scale), the list's column widths and their sticky offsets after
// the first (`--gantt-name`, `--gantt-column`, the Root's
// `--gantt-columns`), the scale rows' height and where the handles sit on
// their bar.
//
// The row height is the model's (`settings.rowHeight`, in pixels): the
// styled Root measures the spacing scale with a probe and keeps the row at
// nine steps (36px at the default density) unless the document sets its
// own, so density reaches the engine and virtualization stays exact. The
// cell width (`settings.cellWidth`, the zoom's) stays the document's: it is
// the time scale, not a density.
//
// ─── PALETTES ───────────────────────────────────────────────────────────────
// The chart is a panel on the floor (`foundation.panel`), Data Grid's frame.
// No member declares a palette but `danger`: the chart paints from the
// palette in scope, so a palette class on the root re-tints the rules, the
// bars, the links, the selection and the focus; a bar takes the palette the
// app gives it per task (a palette class from the bar's className function,
// `(state) => paletteOf(state.task)`), never a colour.
//
// ─── COMPARED WITH (S4) ─────────────────────────────────────────────────────
// - the list reads as Data Grid: a row is `sheet.row` (`base`, a `line` rule
//   below, `foundation.hoverRow`, `foundation.selected`), a list cell
//   `sheet.cell`'s padding and secondary text (`contrast` in a selected
//   row), its sticky cells opaque from their row's fill (`bg-inherit`, as a
//   pinned column), a `line` rule on their inline end;
// - the scale reads as Data Grid's header: the `soft` fill, a `line` rule
//   below each row, the header's medium weight; its cells' labels are
//   secondary `text-xs`, today's at `contrast`; a non-working cell (with
//   `workingTime()`) carries `line` hairline stripes over the `soft`;
// - the toggle is `tree.toggle`: four steps, a chevron that turns a quarter
//   when expanded and mirrors under RTL; a row that cannot expand keeps its
//   room, invisible (`data-disabled` here, `data-leaf` there). The first
//   column's indentation is the tree's four steps per level, plus two;
// - a focused cell is `foundation.focusInset` (the treegrid packs its cells);
// - a bar is the Badge's soft chip (`soft` behind `accent`, Event
//   Calendar's events) on a `line` edge, its progress an `accent` fill, a
//   summary a thinner `accent` bar, a milestone an `accent` diamond on its
//   date. Not a solid `accent` bar with a `contrast` progress: in the
//   palette contract `contrast` is the content on `base` (white on a
//   chromatic palette) and a neutral palette's `accent` and `contrast` are
//   both near-black, so the progress would vanish on either; a selected
//   bar has `ring`'s 2px ring; a held bar lifts like a
//   tile (`tile.item`'s `shadow-lg`), the drag preview is
//   `tile.placeholder`'s dashed `ring` box over a `ring/15` fill;
// - a link is `graph.edge`'s stroke: `line`, two pixels, darker under the
//   pointer, `ring` when selected; the arrow at its end takes the stroke's
//   colour (`context-stroke`), so a critical link's arrow is danger too. The
//   link being drawn is `graph.connectionLine`'s dashed `ring`;
// - the reorder's drop indicator is `tree.dropIndicator`'s `ring` line
//   before or after a row, a `ring` box over `ring/15` around a summary it
//   would go inside (`dock.dropIndicator`'s values);
// - the resize handles' grip is a short `base` bar, the progress handle a
//   `ring`-edged knob (`foundation.knob`), the link handles `ring` rings:
//   none uses the `handle` family, whose mark lines up with a separator's
//   orientation (`data-orientation`) a bar's handle does not carry.
//
// Namespace object: a single `timeline` export with all members.

import { tv } from "tailwind-variants";
import { foundation } from "./foundation";

// ─── ROOT ───────────────────────────────────────────────────────────────────

// The chart: the treegrid and its one scroll container (the package's
// `position` and `overflow`), a panel on the floor. A default height
// (`h-96`) so a plan shows before the app sizes it; the app's `h-*` or a
// flex layout replaces it. The list's widths are set here, from the spacing
// scale: the name column, then each column after it. It names the group
// `timeline`.
const root = tv({
    base: [
        foundation.panel(),
        foundation.focusInset(),
        `
        group/timeline isolate h-96 min-h-0 w-full min-w-0 text-sm
        [--gantt-name:--spacing(56)] [--gantt-column:--spacing(24)]
    `,
    ],
});

// The probe the styled Root measures the spacing scale with: ten steps
// square, never seen (`sheet.probe`). Its size is the density in pixels, so
// a change of `data-density` anywhere above the chart resizes it.
const probe = tv({
    base: "pointer-events-none invisible absolute top-0 size-10",
});

// ─── SCALE ──────────────────────────────────────────────────────────────────

// The scale header (sticky, the package's): Data Grid's `soft` header,
// opaque, so the rows scroll under it.
const scale = tv({ base: "bg-palette-soft" });

// A scale row: eight steps tall (the engine measures the header), a `line`
// rule below. A flex row, so the list header's cells sit side by side
// before the scale cells (which the engine places).
const scaleRow = tv({
    base: "flex h-8 border-b border-palette-line bg-palette-soft",
});

// A scale cell: its label secondary `text-xs` at the header's weight, a
// `line` rule on its inline end; a day's or an hour's centred. Today's in
// `contrast` at the header's weight (Event Calendar's column header) (a day's or an hour's on the floor's `base`); a non-working one (`workingTime()`)
// striped with `line` hairlines.
const scaleCell = tv({
    base: [
        foundation.secondary(),
        `
        flex items-center truncate border-e border-palette-line px-2
        text-xs font-medium select-none
        data-[unit=day]:justify-center data-[unit=hour]:justify-center
        data-non-working:bg-[repeating-linear-gradient(-45deg,var(--palette-line)_0_1px,transparent_1px_--spacing(1.5))]
        data-today:text-palette-contrast
        data-[unit=day]:data-today:bg-palette-base
        data-[unit=hour]:data-today:bg-palette-base
    `,
    ],
});

// A list column's header in the top scale row (the layer's ListHeader):
// sticky at the inline start above the scale cells, opaque, Data Grid's
// header type, a `line` rule on its inline end. As wide as its column.
const listHeader = tv({
    base: `
        sticky start-0 z-1 flex w-(--gantt-column) shrink-0 items-center
        truncate border-e border-palette-line bg-palette-soft px-3 text-xs
        font-medium text-palette-contrast select-none
    `,
});

// The name column's header: the name column's width.
const listHeaderName = tv({ base: "w-(--gantt-name)" });

// The list's place in a lower scale row (the layer's ListSpacer): as wide
// as the whole list, sticky and opaque, with its rule.
const listSpacer = tv({
    base: `
        sticky start-0 z-1 w-[calc(var(--gantt-name)+(var(--gantt-columns)-1)*var(--gantt-column))]
        shrink-0 border-e border-palette-line bg-palette-soft
    `,
});

// ─── ROWS ───────────────────────────────────────────────────────────────────

// A task's row: `sheet.row` — opaque `base` (the sticky cells inherit it),
// a `line` rule below, half of `soft` under the pointer, `soft` with
// `contrast` text when selected. No text selection: a press on a row
// starts a gesture (a drag, a link, a reorder), never a text range. It
// names the group `timeline-row`.
const row = tv({
    base: [
        foundation.hoverRow(),
        foundation.selected(),
        `
        group/timeline-row border-b border-palette-line bg-palette-base
        select-none
    `,
    ],
});

// A list cell after the name's: `sheet.cell`'s padding and secondary text,
// one line, centred on the block axis, opaque from its row's fill (sticky
// over the timeline), a `line` rule on its inline end. A summary's text
// reads at `contrast`, a selected row's too. As wide as a column.
const cell = tv({
    base: [
        foundation.focusInset(),
        `
        flex w-(--gantt-column) min-w-0 items-center gap-1 truncate
        border-e border-palette-line bg-inherit px-3 text-palette-accent/85
        tabular-nums
        group-data-selected/timeline-row:text-palette-contrast
        group-data-summary/timeline-row:text-palette-contrast
    `,
    ],
});

// The name column (the first): as wide as the name, indented by its row's
// level — the tree's four steps per level, plus three: a grid cell's `px-3`,
// where a tree row's two sit inside its root's one — with the toggle
// before the name; a summary's name at medium weight.
const nameCell = tv({
    base: `
        w-(--gantt-name) ps-[calc((var(--gantt-level,1)-1)*var(--spacing)*4+var(--spacing)*3)]
        text-palette-contrast group-data-summary/timeline-row:font-medium
    `,
});

// The task's name in it: takes the rest, truncated.
const name = tv({ base: "min-w-0 flex-1 truncate" });

// The summary's toggle: `tree.toggle` — a chevron that points at the inline
// end, turns a quarter when expanded and mirrors under RTL. A row that
// cannot expand keeps its room, invisible, so names line up. Four steps
// wide: one level of indentation.
const toggle = tv({
    base: `
        flex size-4 shrink-0 cursor-default items-center justify-center
        text-palette-accent/85
        transition-[rotate] duration-150 motion-reduce:transition-none
        hover:text-palette-contrast
        data-disabled:invisible
        ltr:data-expanded:rotate-90
        rtl:-scale-x-100 rtl:data-expanded:-rotate-90
    `,
});

// The row's timeline cell (its inline size the package's): the row's
// height, its focus ring inside. It names the group `timeline-cell`.
const timelineCell = tv({
    base: [foundation.focusInset(), "group/timeline-cell h-full"],
});

// ─── BARS ───────────────────────────────────────────────────────────────────

// A task's bar (its inline place the package's): two steps inside its row
// on the block axis, the Badge's soft chip — `soft` behind `accent`, a
// `line` edge, `rounded-md` — with its progress in `accent`. A summary is a
// thinner `accent` bar, a milestone an `accent` diamond on its date (a
// `before:` mark, centred on the bar's start, which is the date). A
// selected bar has `ring`'s 2px ring; a held one lifts (`tile.item`'s
// `shadow-lg`), dashed while the keyboard holds it. Colours and shadows
// ease, never the geometry. It names the group `timeline-bar`, which its
// handles read.
const bar = tv({
    base: `
        group/timeline-bar inset-y-2 flex items-center rounded-md border
        border-palette-line bg-palette-soft text-xs font-medium
        text-palette-accent select-none
        transition-[background-color,border-color,box-shadow,opacity]
        duration-150 motion-reduce:transition-none
        data-summary:inset-y-3.5 data-summary:rounded-sm
        data-summary:border-palette-accent data-summary:bg-palette-accent
        data-milestone:inset-y-0 data-milestone:overflow-visible
        data-milestone:border-0 data-milestone:bg-transparent
        data-milestone:before:absolute data-milestone:before:top-1/2
        data-milestone:before:start-0 data-milestone:before:size-3
        data-milestone:before:-translate-y-1/2
        ltr:data-milestone:before:-translate-x-1/2
        rtl:data-milestone:before:translate-x-1/2
        data-milestone:before:rotate-45 data-milestone:before:rounded-sm
        data-milestone:before:bg-palette-accent
        data-selected:ring-2 data-selected:ring-palette-ring
        data-selected:ring-offset-1 data-selected:ring-offset-palette-base
        data-dragging:shadow-lg data-grabbed:shadow-lg
        data-grabbed:outline-2 data-grabbed:outline-offset-2
        data-grabbed:outline-dashed data-grabbed:outline-palette-ring
    `,
});

// A bar's progress (its inline size the package's): the bar's height, from
// its start, in `accent`, at the bar's radius. Transparent to the pointer:
// the engine takes a press on the closest part, and a press on the
// progress must move the bar (its ProgressHandle takes the pointer back).
const progress = tv({
    base: `
        pointer-events-none absolute inset-y-0 start-0 rounded-[inherit]
        bg-palette-accent
    `,
});

// What turns a part to `palette-danger`: a bar or a link on the critical
// path (`criticalPath()`), a refused candidate (a drag, a link, a drop).
// The parts add it from their state: a palette is not a utility.
const danger = tv({ base: "palette-danger" });

// ─── LINKS ──────────────────────────────────────────────────────────────────

// The links' layer (its place the package's).
const links = tv({ base: "overflow-visible" });

// A link's path: `graph.edge`'s stroke — `line`, two pixels, darker under the
// pointer, `ring` and thicker when selected — and a pointer (the package
// hit-tests it). On the critical path (`danger`) its stroke is that
// palette's `accent`.
const link = tv({
    base: `
        cursor-pointer fill-none stroke-palette-line stroke-2
        transition-[stroke] duration-150
        hover:stroke-[color-mix(in_oklch,var(--palette-contrast)_40%,var(--palette-line))]
        data-critical:stroke-palette-accent
        data-selected:stroke-palette-ring data-selected:stroke-[2.5px]
    `,
});

// ─── FEATURES ───────────────────────────────────────────────────────────────

// A resize handle (`drag()`): a strip on its bar's `data-edge`, the cursor
// its axis; while the bar is hovered, a short `base` grip inside it, on
// an `accent` hairline so it reads on the fill and on the progress. Not on
// a summary or a milestone (their bar takes no resize).
const resizeHandle = tv({
    base: `
        absolute inset-y-0 z-1 w-2 cursor-ew-resize touch-none
        data-[edge=start]:start-0 data-[edge=end]:end-0
        after:absolute after:inset-y-1 after:start-0.5 after:w-1
        after:rounded-full after:bg-palette-base after:ring-1
        after:ring-palette-accent/40 after:opacity-0
        after:transition-opacity after:duration-150
        group-hover/timeline-bar:after:opacity-100
        group-data-summary/timeline-bar:hidden
        group-data-milestone/timeline-bar:hidden
    `,
});

// The progress handle (`drag()`): inside the Progress, at its end — a small
// knob below the bar (`foundation.knob` on a `ring` edge), shown while the
// bar is hovered or its progress dragged.
const progressHandle = tv({
    base: [
        foundation.knob(),
        `
        pointer-events-auto absolute end-0 -bottom-1.5 z-1 size-3
        cursor-ew-resize touch-none
        rounded-full border-2 border-palette-ring opacity-0
        ltr:translate-x-1/2 rtl:-translate-x-1/2
        transition-opacity duration-150
        group-hover/timeline-bar:opacity-100
        group-data-dragging/timeline-bar:opacity-100
    `,
    ],
});

// The drag's preview (`drag()`, its place — the row's block, the candidate's
// inline extent — the package's): `tile.placeholder`'s dashed `ring` box
// over a `ring/15` fill, drawn at the bar's place in the row (a `before:`
// mark), so the bar's own rounding and inset are kept; solid for a
// keyboard drag (`data-grabbed`). Refused: `danger`.
const dragPreview = tv({
    base: `
        before:absolute before:inset-x-0 before:inset-y-2 before:rounded-md
        before:border-2 before:border-dashed before:border-palette-ring
        before:bg-palette-ring/15
        data-grabbed:before:border-solid
    `,
});

// A link handle (`linking()`): a `ring` ring past its bar's end
// (`data-end`), shown while the bar or its timeline cell is hovered; the
// cursor a crosshair.
const linkHandle = tv({
    base: [
        foundation.knob(),
        `
        absolute top-1/2 z-1 size-3 -translate-y-1/2 cursor-crosshair
        touch-none rounded-full border-2 border-palette-ring opacity-0
        transition-opacity duration-150
        data-[end=start]:-start-4 data-[end=finish]:-end-4
        group-hover/timeline-cell:opacity-100
    `,
    ],
});

// The link being drawn (`linking()`): `graph.connectionLine`'s dashed `ring`
// stroke. Refused: `danger`.
const linkPreview = tv({
    base: "fill-none stroke-palette-ring stroke-2 [stroke-dasharray:6_4]",
});

// A task's baseline (`baselines()`, its inline extent the package's): a
// `line` ghost under the bar — one step tall, in the step between the bar
// and the row's edge.
const baseline = tv({
    base: "bottom-1 h-1 rounded-full bg-palette-line",
});

// Where a dragged row lands (`reorder()`, its place the package's):
// `tree.dropIndicator`'s 2px `ring` line before or after a row, a `ring` box
// over `ring/15` (`dock.dropIndicator`) around a summary it would go inside;
// above the sticky list cells, under the scale. Refused: `danger`.
const dropIndicator = tv({
    base: `
        pointer-events-none z-1 border-palette-ring
        not-data-[drop-position=inside]:-mt-px
        not-data-[drop-position=inside]:border-t-2
        data-[drop-position=inside]:rounded-md
        data-[drop-position=inside]:border-2
        data-[drop-position=inside]:bg-palette-ring/15
    `,
});

// The zoom's buttons (`zoom()`, the layer's ZoomControl): the registry's
// Button Group of outline Clickables; nothing of its own but the icons'
// direction-free size.
const zoomControl = tv({ base: "shrink-0" });

export const timeline = {
    root,
    probe,
    scale,
    scaleRow,
    scaleCell,
    listHeader,
    listHeaderName,
    listSpacer,
    row,
    cell,
    nameCell,
    name,
    toggle,
    timelineCell,
    bar,
    progress,
    danger,
    links,
    link,
    resizeHandle,
    progressHandle,
    dragPreview,
    linkHandle,
    linkPreview,
    baseline,
    dropIndicator,
    zoomControl,
};
