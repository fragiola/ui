// Family `pivot` — a pivot table (the root, the field list's areas and
// their fields and values, the table's frame and the table, its rows,
// corner, header cells and value cells, a group's collapse toggle, the drop
// indicator and the drag preview, and the pieces for the controls the
// package leaves to the app: a field's filter and a value's menu).
// Consumer: ui/pivot-table (the styled layer over
// @fragiola/pivot-table-react).
//
// Decisions in docs/architecture.md §2 (style families, tv with zero
// variants), §1 (palettes) and §5 (special components, S1–S8). The package's
// parts are headless: each one carries its name as `data-pivot-table-part`
// and its state as data-* (`data-axis`, `data-level`, `data-area`; a row's,
// a header's and a cell's `data-subtotal` and `data-total`; a group's and a
// toggle's `data-collapsed` / `data-expanded`; a header's `data-missing` and
// `data-continued`; a field's `data-filtered`; a stop's `data-focused`; with
// dragAndDrop(), the root's and the dragged field's `data-dragging`, the
// target area's `data-drop-target`, the drop indicator's
// `data-orientation`). Every member reads that state with Tailwind data
// variants — no React state in the styles, no custom variant in the theme.
// A field is a tab stop (`tabindex`) only with dragAndDrop(), so its grab
// cursor reads that: no attribute of the layer's says the pivot drags. One
// value is the layer's: the styled HeaderCell sets `--pivot-depth`, a
// compact row header's depth, which its indentation reads (the package
// leaves the indentation to the app).
//
// ─── DATA GRID'S SIBLING (S4) ───────────────────────────────────────────────
// The table is `sheet`'s: the cell padding (`px-3`), the `line` row rules
// (`border-b border-palette-line`), the header type (`font-medium
// text-palette-contrast`, `text-sm`), the `soft` header fill, the body text
// (`text-palette-accent/85`) and the frame (`rounded-lg border
// border-palette-line bg-palette-base`, a scroll container).
// tests/pivot.test.ts pins every one against `sheet`. They differ on
// purpose:
//   - heights are the cells' own (`h-9` a row, `h-10` a column header: the
//     grid's nine and ten steps), not an engine's option: the package
//     measures each line it virtualizes, so the density moves them all;
//   - the row headers are the table's first columns, at full `contrast` in
//     `font-medium` over the row's own fill (`bg-inherit`, opaque: they stay
//     in view over the cells scrolling under them with virtualization()),
//     with a `line` rule at their inline end;
//   - totals are bold on `soft` — a grand total `font-semibold` with `soft`
//     behind it, a subtotal (and a group's own line) `font-medium` at
//     `contrast`;
//   - values are numbers: `tabular-nums`, at the inline end.
//
// ─── NO PALETTE OF ITS OWN ──────────────────────────────────────────────────
// Like `sheet`, a pivot sits in any surface, so no member declares a
// palette: the parts paint from the one in scope, and a palette class on the
// root — or on any element around it — re-tints every part.
//
// ─── FOCUS ──────────────────────────────────────────────────────────────────
// The table has one tab stop and a roving focus over its header cells and
// cells (the package's keyboard), which take the DOM focus: the inset ring
// (`foundation.focusInset`), so a neighbour or the frame's overflow never
// hides it. A field is a tab stop of its own with dragAndDrop(): the
// standalone ring of the chip it is.
//
// ─── STICKY PARTS ───────────────────────────────────────────────────────────
// With virtualization() the head and the row headers stay in view by the
// package's structural style (`position: sticky`, S5: no geometry here). They
// are opaque, and stack: a row header over the cells (`z-1`), the head — a
// stacking context of its own once sticky — over the row headers (`z-2`),
// and inside it the corner over the column headers that scroll under it
// (`z-3` over `z-2`). Without the feature nothing is positioned and the
// stacking does nothing. The table's
// borders are separate (`border-separate border-spacing-0`): a sticky cell
// keeps its own rules.
//
// ─── THE FIELD LIST ─────────────────────────────────────────────────────────
// A field and a value are chips (`chip.item`: the soft badge with the
// standalone ring), a step taller (`h-7`) to hold their controls. An area is
// a dashed `line` box — the drop area of the other packages
// (`drag.sortableGroup`, `query.empty`) — that a drag targeting it outlines
// with the libraries' drop outline (`drag.droppable`, `query.rules`): a 2px
// dashed `ring` outline inside its edge over a `ring/15` fill. The dragged
// field dims to half (`drag.placeholder`). The drop indicator is the tree's
// and the query builder's 2px `ring` line (the package places it, the
// family gives it its thickness), and in the unused area, which it covers,
// Dockable's drop box (`dock.dropIndicator`). The drag preview is the
// field's chip, lifted (`shadow-lg`, as `drag.source` while dragging).
//
// ─── EXPAND AND COLLAPSE ────────────────────────────────────────────────────
// A group's toggle is the tree's chevron (`tree.toggle`): it points at the
// inline end, turns a quarter to point down when its group is expanded, and
// mirrors under RTL (flipped, then turned the other way). A leaf row header
// keeps its room, invisible, so labels line up. Its button is Clickable's
// small square icon button.
//
// Namespace object: a single `pivot` export with all members.

import { tv } from "tailwind-variants";
import { chip } from "./chip";
import { foundation } from "./foundation";

// The pivot table's element: the field list over the table, in a column.
// It names the Tailwind group `pivot` and the container `pivot` (the field
// list's columns read its width). No fill, no frame: the pivot sits in a surface. A drag
// selects no text, and grabs wherever the pointer goes.
const root = tv({
    base: `
        group/pivot @container/pivot flex min-w-0 flex-col gap-4 text-sm
        text-palette-contrast
        data-dragging:select-none data-dragging:**:cursor-grabbing
    `,
});

// ─── THE FIELD LIST ─────────────────────────────────────────────────────────

// The field list: the areas side by side once the pivot is wide enough,
// two by two on a medium width, stacked on a narrow one.
const areas = tv({
    base: "grid gap-3 @lg/pivot:grid-cols-2 @4xl/pivot:grid-cols-4",
});

// An area with its label above it (the layer's Zone).
const zone = tv({ base: "flex min-w-0 flex-col gap-1.5" });

// An area's label: secondary text, the badge's type.
const areaLabel = tv({
    base: [foundation.secondary(), "text-xs font-medium"],
});

// An area: its chips on lines that wrap, in a dashed `line` box at least
// a chip's line tall. A drag that would drop in it (`data-drop-target`)
// draws the drop outline inside its edge, so the area never moves.
// `relative`: its drop indicator is placed inside it.
const area = tv({
    base: `
        relative flex min-h-10 flex-wrap content-start items-center gap-1.5
        rounded-lg border border-dashed border-palette-line p-1.5
        transition-[outline-color,background-color] duration-150
        data-drop-target:outline-2 data-drop-target:-outline-offset-2
        data-drop-target:outline-dashed data-drop-target:outline-palette-ring
        data-drop-target:bg-palette-ring/15
    `,
});

// What an empty area says: secondary text, the badge's type, centred on a
// chip's line.
const areaEmpty = tv({
    base: [foundation.secondary(), "flex h-7 items-center px-1.5 text-xs"],
});

// A field: the chip, a step taller, holding its label and its filter. The
// grab cursor only where the pivot drags (a field is a tab stop only
// then); dragged, it dims to half.
const field = tv({
    extend: chip.item,
    base: `
        h-7 min-w-0 pe-0.5 select-none
        [&[tabindex]]:not-data-dragging:cursor-grab
        data-dragging:opacity-50
    `,
});

// A field's or a value's label, truncated, never pushing its control out.
const fieldLabel = tv({ base: "min-w-0 truncate" });

// A value of the values area: the field's chip, holding its menu.
const value = tv({ extend: chip.item, base: "h-7 min-w-0 px-0.5" });

// Where a drag would drop (see the header). The package places it; the
// family gives the line its thickness and centres it on its offset: 2px
// `ring`, rounded caps. In the unused area there is no line: the box
// covers the area, Dockable's drop box.
const dropIndicator = tv({
    base: `
        pointer-events-none z-10 rounded-full bg-palette-ring
        data-[orientation=vertical]:w-0.5
        data-[orientation=vertical]:-ms-px
        data-[orientation=horizontal]:h-0.5
        data-[orientation=horizontal]:-mt-px
        not-data-orientation:rounded-md not-data-orientation:border-2
        not-data-orientation:border-palette-ring
        not-data-orientation:bg-palette-ring/15
    `,
});

// What follows the pointer during a pointer drag: the field's chip, lifted
// as every held item is (`shadow-lg`, `scale-102`).
// The package places it (`position: fixed`, a transform).
const dragPreview = tv({
    extend: chip.item,
    base: "z-50 h-7 cursor-grabbing shadow-lg scale-102",
});

// ─── THE TABLE ──────────────────────────────────────────────────────────────

// The table's frame: `sheet.root`'s panel (`foundation.panel`), a scroll
// container (the layer's Frame). With virtualization() it is the element
// that scrolls — give it a height.
const frame = tv({
    base: [foundation.panel(), "min-w-0 overflow-auto"],
});

// The table: as wide as its columns, at least its frame's width; separate
// borders (see the header); numbers in tabular figures. The last row
// leaves its rule to the frame.
const table = tv({
    base: `
        w-max min-w-full border-separate border-spacing-0 text-sm
        text-palette-contrast tabular-nums
        [&_tbody>tr:last-child>*]:border-b-0
    `,
});

// The head: sticky with virtualization() (the package's style), it is a
// stacking context of its own — above the row headers that scroll under
// it.
const head = tv({ base: "z-2" });

// A row: opaque `base` (its row headers inherit it), the half-`soft` hover
// of a row in a grid, `soft` on the grand total.
const row = tv({
    base: [foundation.hoverRow(), "bg-palette-base data-total:bg-palette-soft"],
});

// The corner, above the row headers: the head's `soft` fill, its rules.
const corner = tv({
    base: `
        z-3 border-e border-b border-palette-line bg-palette-soft
    `,
});

// A header cell: `sheet.headerCell`'s padding, rule and type, one line. A
// column header (`data-axis=cols`) is ten steps tall on the head's `soft`;
// a row header nine, on its row's fill, with a rule at its inline end and
// its depth's indentation (four steps a level: the tree's), from
// `--pivot-depth`. A total `font-semibold` on `soft`; a missing key's
// label in italics.
const headerCell = tv({
    base: [
        foundation.focusInset(),
        `
        h-9 border-b border-palette-line px-3 text-start align-middle
        font-medium whitespace-nowrap text-palette-contrast
        data-[axis=cols]:z-2 data-[axis=cols]:h-10
        data-[axis=cols]:bg-palette-soft
        data-[axis=rows]:z-1 data-[axis=rows]:border-e
        data-[axis=rows]:bg-inherit
        data-[axis=rows]:ps-[calc(var(--pivot-depth,0)*var(--spacing)*4+var(--spacing)*3)]
        data-total:bg-palette-soft data-total:font-semibold
        data-missing:italic
    `,
    ],
});

// A header cell's content: its toggle (or a leaf's room) and its label, on
// one line.
const headerLabel = tv({
    base: "flex max-w-full min-w-0 items-center gap-1.5",
});

// A value cell: the table's padding, its rule and secondary text, nine
// steps tall, a number at the inline end. A subtotal at `contrast` in
// `font-medium`, a total in `font-semibold` on `soft`.
const cell = tv({
    base: [
        foundation.focusInset(),
        `
        h-9 border-b border-palette-line px-3 text-end align-middle
        whitespace-nowrap text-palette-accent/85
        data-subtotal:font-medium data-subtotal:text-palette-contrast
        data-total:bg-palette-soft data-total:font-semibold
        data-total:text-palette-contrast
    `,
    ],
});

// A group's collapse toggle: what it adds to Clickable's small square icon
// button — the tree's chevron (see the header), on the icon.
const toggle = tv({
    base: `
        size-5 shrink-0 text-palette-accent/85
        *:transition-[rotate] *:duration-150 motion-reduce:*:transition-none
        ltr:data-expanded:*:rotate-90
        rtl:*:-scale-x-100 rtl:data-expanded:*:-rotate-90
    `,
});

// A leaf row header's room, where its siblings' toggles are.
const toggleSpace = tv({ base: "invisible size-5 shrink-0" });

// ─── CONTROLS ───────────────────────────────────────────────────────────────

// A field's filter button: what it adds to Clickable's small square icon
// button. While a filter applies (`data-checked`, set by the layer), it is
// `checked` — the "on" mark of the registry's two-state controls.
const filterTrigger = tv({
    base: [
        foundation.checked(),
        "size-6 shrink-0 rounded-md [&_svg:not([class*='size-'])]:size-icon-xs",
    ],
});

// A filter's popover: a column of its search, its values and its action.
const filterContent = tv({ base: "flex w-64 flex-col gap-3" });

// A filter's values: a list that scrolls past a dozen.
const filterValues = tv({
    base: "-mx-1 flex max-h-56 flex-col gap-0.5 overflow-y-auto px-1",
});

// A filter's value: its check box and label, and "Only" at the inline end.
const filterValue = tv({
    base: "flex min-h-8 items-center justify-between gap-2",
});

// How many records hold a value: secondary text, tabular.
const count = tv({
    base: [foundation.secondary(), "tabular-nums"],
});

// A value's menu trigger: its label and a chevron, the chip's full height;
// Clickable's ghost button inside the chip.
const valueTrigger = tv({
    base: `
        h-6 min-w-0 gap-1 px-1.5 text-xs text-palette-contrast
        [&_svg:not([class*='size-'])]:size-icon-xs
    `,
});

// A value's popover: a column of its pickers and its remove action.
const valueContent = tv({ base: "flex w-64 flex-col gap-3" });

// A value's picker: the registry's Field, full width.
const valuePicker = tv({ base: "w-full" });

// A value's remove action: Clickable's small outline button, at the
// column's start.
const valueRemove = tv({ base: "self-start" });

export const pivot = {
    root,
    areas,
    zone,
    areaLabel,
    area,
    areaEmpty,
    field,
    fieldLabel,
    value,
    dropIndicator,
    dragPreview,
    frame,
    table,
    head,
    row,
    corner,
    headerCell,
    headerLabel,
    cell,
    toggle,
    toggleSpace,
    filterTrigger,
    filterContent,
    filterValues,
    filterValue,
    count,
    valueTrigger,
    valueContent,
    valuePicker,
    valueRemove,
};
