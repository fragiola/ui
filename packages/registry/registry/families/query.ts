// Family `query` — a query builder (the root, a group and its header, the
// list of a group's children and each child's item, a rule, the handle, the
// combinator, the negation, the empty state, the drop indicator, and the
// pieces for the controls the package leaves to the app: the field,
// operator and value-source selects, the value editors and the actions).
// Consumer: ui/query-builder (the styled layer over
// @fragiola/query-builder-react).
//
// Decisions in docs/architecture.md §2 (style families, tv with zero
// variants), §1 (palettes) and §5 (special components, S1–S8). The package's
// parts are headless: each one carries its state as data-*
// (`data-query-builder-part`, `data-node-id`, `data-query-builder-path`;
// a group's and a rule's `data-disabled`, `data-muted`, `data-invalid`, a
// group's `data-not`; a list's `data-empty`; with dragAndDrop(), the root's
// and the dragged node's `data-dragging`, the target list's
// `data-drop-target`, the drop indicator's `data-position` and `data-copy`).
// Every member reads that state with Tailwind data variants — no React state
// in the styles, no custom variant in the theme. One attribute is the
// layer's: the styled Root marks itself `data-draggable` when its features
// include dragAndDrop(), the one thing the package does not say on an
// element, so a handle shows the grab cursor only where it drags.
//
// ─── A FORM, NOT A TREE OF CARDS ────────────────────────────────────────────
// The builder reads as a form: a rule is a row of the registry's controls
// (Select, Field.Row + Input, Switch, Tags Input, Combobox) and actions
// (Clickable); a group is a block with a header (its handle, the combinator
// as a SegmentedControl, NOT as a toggle, its actions) over its children.
//
// ─── NO PALETTE OF ITS OWN ──────────────────────────────────────────────────
// Groups nest, so like `split`, `tree` and `sheet` no member declares a
// palette: the parts paint from the one in scope, and a palette class on the
// root — or on any group — re-tints its subtree. A group has NO fill: an
// invalid node arrives by palette inheritance (`[data-invalid]` applies
// `palette-danger`, global.css), whose `base` is the red meant for a solid
// fill; with a transparent group and the controls' transparent boxes, an
// invalid rule is red strokes and red text, never a red block — the field's
// own rule (visual-language.md, "The control box").
//
// ─── NESTING (S4) ───────────────────────────────────────────────────────────
// A group is a `line`-bordered block with `rounded-lg` (`foundation.panel`'s
// edge without its fill, above). Its children step in by one tree level:
// four spacing steps of logical start padding on the list, the tree's
// indentation (`tree.row`, `--tree-depth` × four steps) — on the spacing
// scale, so density scales it; `ps`, so RTL mirrors it. The nesting is the
// DOM's (a nested group sits in its parent's list): no depth math here.
//
// ─── DISABLED AND MUTED ─────────────────────────────────────────────────────
// `data-disabled` and `data-muted` mark the node AND every node below it. A
// disabled node's controls are disabled themselves (the part hooks give
// them `disabled`), so they dim with `foundation.disabled` and the node adds
// nothing — dimming the node too would compound. A muted node (left out of
// the formats) is still editable: the outermost muted node dims, half
// strength, and the nodes inside it do not compound (`not-in-data-muted`).
//
// ─── DRAG AND DROP ──────────────────────────────────────────────────────────
// The handle is the drag handle of the other packages (`drag.handle`,
// `tile.dragHandle`): a grip button, secondary text, lit `soft` while held.
// The dragged node dims to half, as a source an overlay shows
// (`drag.placeholder`). The list a drop would land in shows the libraries'
// drop outline (`drag.droppable`): a 2px dashed `ring` outline inside its
// edge over a `ring/15` fill. The drop indicator is the tree's: a 2px `ring`
// line (`tree.dropIndicator`) centred in the gap before or after its node, a
// `ring` box around a group it drops into, dashed while the copy modifier is
// held. The package reads no layout for it and places nothing: it is the
// one part this family positions (absolutely, inside its node, which is
// `relative`).
//
// Namespace object: a single `query` export with all members.

import { tv } from "tailwind-variants";
import { foundation } from "./foundation";

// The builder's element: its children, in a column. It names the Tailwind
// group `query` (a handle's grab cursor reads its `data-draggable`). No
// fill, no frame: the builder sits in a surface. A drag selects no text.
const root = tv({
    base: `
        group/query flex flex-col gap-2 text-sm text-palette-contrast
        data-dragging:select-none
    `,
});

// A group (`role="group"`): a bordered block, its header over its list. See
// the header for why it has no fill. `relative`: its drop indicator is
// placed inside it.
const group = tv({
    base: `
        relative flex min-w-0 flex-col gap-2 rounded-lg border
        border-palette-line p-3
        data-dragging:opacity-50
        data-muted:not-in-data-muted:opacity-50
    `,
});

// A group's header: its handle, the combinator, NOT and the actions, on one
// line that wraps on a narrow screen.
const header = tv({ base: "flex flex-wrap items-center gap-2" });

// A row's or a header's actions (add, clone, remove), pushed to the inline
// end.
const actions = tv({ base: "ms-auto flex shrink-0 items-center gap-1" });

// A group's children (`role="list"`), one tree level in (see the header). A
// drag that would drop into this group (`data-drop-target`) draws the drop
// outline inside its edge, so the list never moves. An empty list takes no
// room: the group's empty state stands beside it.
const rules = tv({
    base: `
        flex flex-col gap-2 rounded-md ps-4
        data-empty:hidden
        data-drop-target:outline-2 data-drop-target:-outline-offset-2
        data-drop-target:outline-dashed data-drop-target:outline-palette-ring
        data-drop-target:bg-palette-ring/15
    `,
});

// A child's item element (`role="listitem"`): the rule or the group inside
// it lays itself out.
const item = tv({ base: "min-w-0" });

// A rule: its handle, the field, operator and value controls and its
// actions, on one line that wraps. `relative`: its drop indicator is placed
// inside it. Invalid by palette inheritance (see the header).
const rule = tv({
    base: `
        relative flex min-w-0 flex-wrap items-center gap-2
        data-dragging:opacity-50
        data-muted:not-in-data-muted:opacity-50
    `,
});

// A node's handle: the structure's roving tab stop (one for the whole
// query) and, with dragAndDrop(), what the pointer drags and Space grabs.
// `drag.handle`'s and `tile.dragHandle`'s grip button (S4), in the package's
// vocabulary. The grab cursor only where the builder drags.
const handle = tv({
    base: [
        foundation.focus(),
        `
        inline-flex size-6 shrink-0 items-center justify-center rounded-md
        text-palette-accent/85 transition-colors duration-150
        [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-icon
        not-data-disabled:hover:bg-palette-soft
        not-data-disabled:hover:text-palette-contrast
        data-dragging:bg-palette-soft data-dragging:text-palette-contrast
        data-disabled:opacity-50
        group-data-draggable/query:not-data-disabled:not-data-dragging:cursor-grab
        data-dragging:cursor-grabbing
    `,
    ],
});

// The combinator as the package's button (a press switches to the next
// one): what Clickable's outline button adds to it — dimmed while its group
// is disabled (`disabled`). Its name is the combinator's, upper case, so
// `and` reads as AND.
const combinator = tv({ base: [foundation.disabled(), "min-w-12 uppercase"] });

// The combinator as a segmented control (CombinatorControl): every
// configured combinator, side by side, upper case (on the segments: a
// button does not inherit `text-transform`).
const combinatorControl = tv({ base: "shrink-0 *:uppercase" });

// NOT, a toggle: what Clickable's outline button adds to it. Pressed
// (`aria-pressed`), it is `current`, as the registry's Toggle; dimmed
// while its group is disabled.
const not = tv({
    base: [foundation.current(), foundation.disabled(), "uppercase"],
});

// A group's empty state (`QueryBuilder.Empty`): a message and its actions in
// a dashed `line` box — the empty list's drop area (`drag.sortableGroup`) —
// with secondary text, one tree level in like the list it stands for.
const empty = tv({
    base: `
        ms-4 flex flex-wrap items-center gap-2 rounded-md border
        border-dashed border-palette-line px-3 py-2 text-sm
        text-palette-accent/85
    `,
});

// Where a drag would drop (see the header). Placed inside its node:
// `before` / `after`, a 2px `ring` line centred in the gap (`gap-2`) above
// or below it; `inside`, a `ring` box around the group. Dashed while the
// copy modifier is held.
const dropIndicator = tv({
    base: `
        pointer-events-none absolute inset-x-0 z-10 border-palette-ring
        data-[position=before]:-top-[calc(var(--spacing)+1px)]
        data-[position=after]:-bottom-[calc(var(--spacing)+1px)]
        not-data-[position=inside]:border-t-2
        data-[position=inside]:inset-y-0 data-[position=inside]:rounded-lg
        data-[position=inside]:border-2
        data-copy:border-dashed
    `,
});

// A field, operator or value-source select: the registry's Select trigger,
// as wide as its longest word rather than the row (a field row is full
// width). Dimmed while its rule is disabled: the trigger dims itself only
// inside a disabled Field.
const select = tv({
    base: [foundation.disabled(), "w-auto min-w-32 shrink-0"],
});

// The value: the rest of the row, never narrower than a short entry.
const value = tv({ base: "min-w-40 flex-1" });

// A value chosen from options (a Select trigger): the value's room, dimmed
// while its rule is disabled, as `select`. A typed value needs no dimming
// of its own: its Field frame dims it.
const valueSelect = tv({ extend: value, base: foundation.disabled() });

// A value of two bounds (between): two fields and the word between them.
const between = tv({ base: "flex min-w-0 flex-1 items-center gap-2" });

// The word between two bounds: secondary text.
const betweenText = tv({ base: [foundation.secondary(), "shrink-0"] });

// Several values (a multiple select): what the chips' row adds to the
// field's box (`field.row`) — the chips and the input on lines that wrap,
// at least a control's height.
const chips = tv({
    base: [
        foundation.disabled(),
        "min-h-control items-center gap-1.5 px-3 py-1",
    ],
});

// A boolean value: the registry's Switch, centred on the row's line.
const toggle = tv({ base: "self-center" });

export const query = {
    root,
    group,
    header,
    actions,
    rules,
    item,
    rule,
    handle,
    combinator,
    combinatorControl,
    not,
    empty,
    dropIndicator,
    select,
    value,
    valueSelect,
    between,
    betweenText,
    chips,
    toggle,
};
