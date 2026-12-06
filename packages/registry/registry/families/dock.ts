// Family `dock` — the docking layout (root, row, tabset, header, tab list, scrolling tab list, tab,
// tab label, tab marker, tab rename field, tab action, actions, panel, splitter, drop and edge
// indicators, border strip, border content, popout root).
// Consumer: ui/dockable (the styled layer over @fragiola/dockable-react).
//
// Decisions in docs/architecture.md §2 (style families, tv with zero
// variants) and §1 (palettes). Dockable's primitives are headless: they emit
// state as data-* attributes and set only structural inline styles. Every
// member reads that state with Tailwind data variants — no React state in
// the styles, no custom variant in the theme.
//
// ─── ONE PALETTE, NO TOKENS ─────────────────────────────────────────────────
// Dockable's own example themes shape the layout with ~25 `--dk-*` tokens.
// None comes here: sizes come from Tailwind's scale, the radius from the
// radius tokens, the header's floor from `h-control`. The whole layout paints from
// ONE palette — the one on the root (`palette-surface` by default) — so a
// palette class on the root re-tints every part. A tab's panel is portalled
// into the root (so its content survives a move), not into its tabset: a
// palette class on one tabset reaches its header, and its panels need the
// same class. Tabsets are told apart from the floor by their line and their
// radius, never by a second palette: a hardcoded `palette-raised` on the
// tabset would redeclare `ring` and swallow a `surface-*` ring swap on the
// root, and the ring is what marks the active tabset.
//
// The swaps are surface-tier only, for the reason the sidebar gives: resting
// tabs are secondary text (`text-palette-accent/85`), readable on neutral
// surfaces.
//
// ─── STRUCTURAL STYLE WINS ──────────────────────────────────────────────────
// Row, TabSet, Panel and the border frame carry structural inline styles
// (position, geometry, display, flex sizing) that always win. No member sets
// those on them: a `flex-1` or a `w-*` there would compile and do nothing.
// The root row's margin is not one of them (see `row`).
// The root has no size of its own either — the consumer gives it one.
//
// ─── TABS ───────────────────────────────────────────────────────────────────
// `tab` takes the values of ui/tabs.tsx's tab — text-sm,
// font-medium, secondary text at rest, a soft fill and contrast text when
// current, the ring outline on focus-visible — but not its radius: a dock tab
// is structure (architecture §4, "Radius roles"), square at every radius
// level, lit by its fill and the marker's underline. It is at least `h-8`, the height of a
// `size="sm"` Clickable, so a tab and the header's buttons line up. It is not
// extracted into a shared member: the two read different state (`data-active`
// there, `data-selected` here, plus a drag), and tabs.tsx is not a family.
// The negative result is recorded in the port report.
//
// A border's tabs are the same tab in the same list: a side border turns
// them (`writing-mode`) by reading the strip's state through the named group
// `group/border`, never through `data-orientation` alone — a Row carries one
// too, and a tabset's tab sits inside rows. A tabset's tabs have no border
// ancestor, so the border rules never reach them. Two members instead would
// be the same skeleton twice.
//
// The active tabset is marked by `tabMarker`, a ring bar under its selected
// tab, read from the tab's own state through its named group: Dockable 0.4
// puts `data-tabset-active` on a tab (and its panel) while its tabset is its
// layout's active one, so "the selected tab of the active tabset" is
// `[data-tabset-active][data-selected]` — no ancestor selector reaching for
// the TabSet's `data-active`. It sits on the header's line (`-bottom-0.5`,
// the tab list's `py-0.5`), at any density.
//
// ─── HEIGHTS AND EDGE DOCKING ───────────────────────────────────────────────
// The header's floor is a fixed `2.25rem` (the default control height), not
// `min-h-control`: Dockable docks to a layout edge from a band that needs a
// header of ~30px or more, and `h-control` follows the spacing axis, so a
// compact density would take it below that. Above the floor it grows with its content: a tab fills its
// strip (`self-stretch`, at least `h-8`), so under a spacious density the
// tabs grow, the header with them, and the marker stays on the line — a fixed
// header would clip both. A border strip has the same floor across.
//
// ─── STACKING ───────────────────────────────────────────────────────────────
// Panels are portalled into the root after the tabsets: splitters are `z-10`
// so their grab area stays above the panels' edges, a border's panels `z-15`
// above the splitters (an overlay border's panel covers the layout's edge,
// splitters included), the indicators `z-20` above every panel, and an
// overlay border's content `z-30` — its own splitter — above all.
//
// Namespace object: a single `dock` export with all members.

import { tv } from "tailwind-variants";
import { foundation } from "./foundation";
import { handle } from "./handle";

// The layout's floor. `palette-surface` by default — merged away by any
// palette class the consumer passes (cn knows the palette group).
const root = tv({
    base: "palette-surface bg-palette-base text-sm text-palette-contrast",
});

// The layout's root row — the only row with `data-root`: a margin is the
// gutter between the floor's edge and the outer tabsets, as wide as a
// splitter, so every gap in the layout is the same — 6px at the default
// density, none under `data-handle="ide"` (`1 - --handle-seam`, see
// `splitter`). A margin, because the
// row's position and inset are structural (`absolute; inset: 0`) and the
// root's padding would not move it; a margin on an absolutely positioned box
// with both insets set shrinks it, and the engine measures what it renders.
const row = tv({
    base: "data-root:m-[calc(var(--spacing)_*_1.5_*_(1_-_var(--handle-seam,0)))]",
});

// A tabset: the line sets it apart from the floor. It is structure, so it
// is square at every radius level (architecture §4, "Radius roles"). Under
// `data-handle="ide"` it has no line either (it scales by `1 - --handle-seam`):
// tabsets meet, and the 1px splitter between them is their one shared
// edge, never a doubled border. Empty, it keeps a dashed outline where tabs
// can be dropped, at every level.
const tabset = tv({
    base: `
        border-[length:calc((1_-_var(--handle-seam,0))_*_1px)]
        border-palette-line bg-palette-base
        data-empty:border data-empty:border-dashed
    `,
});

// The bar above a tabset's content: its tab list, the overflow trigger and
// the actions. The line is the one the tab marker sits on.
const header = tv({
    base: "flex min-h-[2.25rem] shrink-0 items-center border-b border-palette-line",
});

// The tab strip's row, shared by both strips below. Not a member: it says
// nothing about what happens to the tabs that do not fit. In a side border
// it is a column.
const tabListSkeleton = tv({
    base: `
        flex min-w-0 flex-1 items-center gap-1 self-stretch px-1 py-0.5
        group-data-[orientation=vertical]/border:min-h-0
        group-data-[orientation=vertical]/border:flex-col
        group-data-[orientation=vertical]/border:px-0.5
        group-data-[orientation=vertical]/border:py-1
    `,
});

// The strip when Dockable manages overflow (the default): the engine hides
// the tabs that do not fit, the overflow trigger lists them, and
// `overflow-hidden` clips a tab the engine is about to hide.
const tabList = tv({ extend: tabListSkeleton, base: "overflow-hidden" });

// The strip that keeps every tab (`overflow={false}`) and scrolls them
// instead, with no scrollbar in a header this short: the wheel, a trackpad
// and the arrow keys (focus scrolls a tab into view) reach them. It is what a
// popout window gets (see ui/dockable/parts.tsx, TabList).
const scrollingTabList = tv({
    extend: tabListSkeleton,
    base: "overflow-x-auto overflow-y-hidden [scrollbar-width:none]",
});

// The values of ui/tabs.tsx's tab (see the header), lit by Dockable's state.
// In a side border it turns: a start border reading upwards
// (`data-tab-direction=up`) turns half a turn more. Turned, the text's inline
// axis is vertical, and `px`/`py` are logical (padding-inline/-block): the
// inline padding is the room above and below the label, the block padding
// the room beside it — not the other way round.
const tab = tv({
    base: [
        foundation.hover(),
        foundation.focusInset(),
        foundation.selected(),
        `
        group/tab relative flex min-h-8 max-w-60 shrink-0 self-stretch cursor-pointer select-none
        items-center gap-1.5 px-2.5 text-sm font-medium
        text-palette-accent/85 transition-colors hover:text-palette-contrast
        data-dragging:opacity-50
        [&_svg:not([class*='size-'])]:size-icon-sm
        [&_svg]:pointer-events-none [&_svg]:shrink-0
        group-data-[orientation=vertical]/border:max-h-60
        group-data-[orientation=vertical]/border:min-w-8
        group-data-[orientation=vertical]/border:px-3
        group-data-[orientation=vertical]/border:py-0
        group-data-[orientation=vertical]/border:[writing-mode:vertical-rl]
        group-data-[tab-direction=up]/border:rotate-180
    `,
    ],
});

// A tab's text: truncated, so a long label never pushes its action out.
const tabLabel = tv({ base: "truncate" });

// The active tabset's marker, under its selected tab (see the header).
const tabMarker = tv({
    base: `
        pointer-events-none absolute inset-x-2 -bottom-0.5 hidden h-0.5
        bg-palette-ring
        group-data-tabset-active/tab:group-data-selected/tab:block
    `,
});

// A tab's rename field (TabRename): the registry's Field.Root (its
// `data-invalid` turns the field danger), in the label's place, as wide as a
// long label. The values of Tree's rename field.
const tabRename = tv({ base: "w-36 min-w-0" });

// Its frame: Field.Row (the box: border, fill, radius, focus ring — rule 3),
// two spacing steps shorter than the tab so it sits inside it.
const tabRenameFrame = tv({ base: "h-6" });

// Its control: the registry's Input, with a tab's padding instead of a
// standalone field's.
const tabRenameInput = tv({ base: "px-1.5 py-0" });

// A button inside a tab (close). The tab is already soft when selected, so
// the button's hover steps to the line, the next step up the same palette.
const tabAction = tv({
    base: `
        -me-1 rounded-sm text-palette-accent/85
        hover:bg-palette-line hover:text-palette-contrast
    `,
});

// The header's buttons, after the tab list: pop out, maximize.
const actions = tv({
    base: "flex shrink-0 items-center gap-0.5 pe-1",
});

// A tab's content. The engine positions it over the tabset's content area,
// inside the tabset's border, square like the tabset. A
// border's panel (its layout path starts `/border/`, the package's stable
// selector) stacks above the splitters (see the header).
const panel = tv({
    base: `
        bg-palette-base
        text-palette-contrast
        data-[layout-path^='/border/']:z-15
    `,
});

// The bar between two children of a row, or beside a border's panel. Its
// look is the `handle` family's (families/handle.ts), shared with
// Splitter's separator: the cursors, `z-10`, the rule — `ring` on hover,
// drag and focus, the 3px focus bar — and its mark (`splitterMark`), which
// the `data-handle` axis chooses. What is its own is geometry, which the
// engine measures:
//
// - by default a 6px gap (`var(--spacing) * 1.5`, the root row's margin),
//   whose rule stays transparent at rest, since the tabsets on either side
//   already draw their lines; the rule stops short of the tabsets' rounded
//   corners (`var(--spacing)` from each end);
// - under `data-handle="ide"` (`--handle-seam: 1`) a 1px seam: the gap
//   scales to nothing and `max(1px, …)` keeps the bar, the tabsets lose
//   their frames, and the rule is painted in `line` at rest
//   (`line / seam × 100%`) and runs end to end — the one edge the tabsets
//   share.
//
// Its hit area is its `::before`, never under 9px (`min(0px, 50% - 4.5px)`
// each side: 9px on the 1px seam, 9px on the 6px gap), so a thin bar stays
// easy to grab and the thick dragged rule is an overlay: neither moves the
// tabsets. Inside an overlay border it floats over the layout, so it takes
// the floor's fill.
const splitter = tv({
    extend: handle.target,
    base: `
        in-data-overlay:bg-palette-base
        before:absolute
        after:bg-palette-line/[calc(var(--handle-seam,0)_*_100%)]
        data-[orientation=vertical]:w-[max(1px,calc(var(--spacing)_*_1.5_*_(1_-_var(--handle-seam,0))))]
        data-[orientation=vertical]:before:inset-y-0
        data-[orientation=vertical]:before:inset-x-[min(0px,calc(50%_-_4.5px))]
        data-[orientation=vertical]:after:inset-y-[calc(var(--spacing)_*_(1_-_var(--handle-seam,0)))]
        data-[orientation=horizontal]:h-[max(1px,calc(var(--spacing)_*_1.5_*_(1_-_var(--handle-seam,0))))]
        data-[orientation=horizontal]:before:inset-x-0
        data-[orientation=horizontal]:before:inset-y-[min(0px,calc(50%_-_4.5px))]
        data-[orientation=horizontal]:after:inset-x-[calc(var(--spacing)_*_(1_-_var(--handle-seam,0)))]
    `,
});

// The mark on a splitter: the handle's (see `splitter`). The parts render
// it inside every splitter, so Dockable's handles and Splitter's grips look
// the same under each `data-handle` level.
const splitterMark = handle.mark;

// Where a dragged tab would land. Solid inside or beside a tabset, dashed at
// the layout's outer edge (`data-drop-kind=edge`). The core hides it when a
// drop rule refuses the target. Square: a drop box takes the radius of what
// it frames, and a tabset is structure.
const dropIndicator = tv({
    base: `
        z-20 border-2 border-palette-ring bg-palette-ring/15
        transition-[left,top,width,height] duration-150
        data-[drop-kind=edge]:border-dashed
        motion-reduce:transition-none
    `,
});

// The band along a layout edge where a drop docks to that edge.
const edgeIndicator = tv({
    base: `
        z-20 bg-palette-ring/30
        data-drop-target:bg-palette-ring
    `,
});

// A border's strip: at least as thick as the header (`--height-control`), on the
// floor, with a line on the layout's side. The named group its list and
// tabs read (see the header).
const border = tv({
    base: `
        group/border shrink-0 border-palette-line bg-palette-base
        data-[orientation=vertical]:min-w-[2.25rem]
        data-[orientation=horizontal]:min-h-[2.25rem]
        data-[location=start]:border-e data-[location=end]:border-s
        data-[location=top]:border-b data-[location=bottom]:border-t
        data-drop-target:bg-palette-soft
    `,
});

// Where a border's panel opens. Docked, it sits beside the layout and needs
// nothing; overlaid, it floats over the layout's edge. It stays transparent:
// the engine positions the tab's panel UNDER it and lets presses through its
// empty area (`pointer-events: none`) — a fill here would hide the panel. It
// carries the line on the layout's side, the shadow, and the stacking that
// keeps its splitter above the tabsets.
const borderContent = tv({
    base: `
        data-overlay:z-30 data-overlay:border-palette-line data-overlay:shadow-lg
        data-overlay:data-[location=start]:border-e
        data-overlay:data-[location=end]:border-s
        data-overlay:data-[location=top]:border-b
        data-overlay:data-[location=bottom]:border-t
    `,
});

// A popout window's floor: the root's, in the window's own document — the
// root is not its ancestor there, so it declares the palette again.
const popoutRoot = root;

export const dock = {
    root,
    row,
    tabset,
    header,
    tabList,
    scrollingTabList,
    tab,
    tabLabel,
    tabMarker,
    tabRename,
    tabRenameFrame,
    tabRenameInput,
    tabAction,
    actions,
    panel,
    splitter,
    splitterMark,
    dropIndicator,
    edgeIndicator,
    border,
    borderContent,
    popoutRoot,
};
