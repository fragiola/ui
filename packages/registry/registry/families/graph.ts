// Family `graph` — the node editor and diagram canvas (the root and its
// background, the nodes and a sub-flow's group, the handles, the edges, their
// labels and hit areas, the connection line and the reconnect anchors, the
// controls, the toolbars, the selection box and rectangle, a panel over the
// canvas, the minimap, the node resizer and the refused connection).
// Consumer: ui/flow (the styled layer over @fragiola/flow-react).
//
// Decisions in docs/architecture.md §2 (style families, tv with zero
// variants), §1 (palettes) and §5 (special components, S1–S8). Flow's
// primitives are headless: every element names its part
// (`data-flow-part`) and carries its state as data-* attributes, present or
// absent (`data-selected`, `data-dragging`, `data-resizing`, `data-panning`,
// `data-connecting`, `data-selecting`, `data-interactive`, `data-valid`,
// `data-invalid`, `data-connectable`, `data-connectable-start`,
// `data-connectable-end`, `data-handle-type`, `data-side`, `data-animated`,
// `data-reconnecting`, `data-disabled`, `data-position`, `data-variant`,
// `data-direction`, `data-end`). Every member reads that state with Tailwind
// data variants — one exception, the refused connection (see `refused`).
// One attribute is the layer's: Root adds `data-draggable` when its
// features include `drag()`, so a node shows the grab hand only where it
// drags.
//
// The name is `graph`, not `flow`: a family named `flow` would read as a
// layout flow (`flex`, the document's flow).
//
// ─── STRUCTURAL STYLE WINS ──────────────────────────────────────────────────
// The engine places the viewport (its `transform`), every node (`absolute`,
// its translate, its z-index, the document's width and height), the handles
// (centred on their side), the edges' SVG layers, the edge labels and the
// toolbars (a translate), the selection box and rectangle, the resizer and
// its handles. No member sets those on them: a `translate-*`, a `top-*` or
// an `absolute` there would compile and do nothing — or fight the engine.
// Only the panels over the canvas (the controls, the minimap, a Panel) are
// placed by the family, with logical insets.
//
// ─── THE CANVAS IS A COORDINATE SPACE ───────────────────────────────────────
// A flow's x grows to the right in both directions of text: a node's
// position, a handle's side (`top`, `right`, `bottom`, `left`) and a resize
// handle's corner are the document's geometry, physical like a map's, and
// `dir="rtl"` does not mirror them (it would move every node). What sits on
// the canvas as text — a node's content, a label, a toolbar, the controls,
// the minimap's corner — follows the direction: their insets are logical
// (`start-3`, `end-3`).
//
// ─── PALETTES ───────────────────────────────────────────────────────────────
// The root is a panel on the floor (`foundation.panel`): the floor's `base`
// behind a `line` stroke, `rounded-lg`, Data Grid's frame. The canvas is
// quiet: the background's dots are `line`. A node is a card that shares
// the canvas's palette and stands apart by its `line` border and the light
// shadow, as the Create page's cards share their frame's surface
// (docs/visual-language.md, "Surfaces"): the panel's values
// (`foundation.panel`) with `shadow-sm`. What floats over the canvas — the
// controls, a toolbar, a panel, the minimap — is raised
// (`foundation.raised`). Everything else paints from the palette in scope,
// so a palette class on the root re-tints the canvas, the dots, the nodes'
// selection, the edges, the handles and the selection box. The SVG parts
// take their colour from the same roles (`stroke-palette-*`,
// `fill-palette-*`, `text-palette-*` for `currentColor`): never a literal
// colour, so both themes and a palette swap reach them.
//
// "On" is `ring` (docs/visual-language.md): a selected node's border, a
// selected or focused edge, a handle a connection starts at or would end at,
// the connection line, the selection box. A connection the flow refuses
// turns danger. A palette is a plain class, not a utility, so Tailwind
// cannot put it behind a variant (`data-invalid:palette-danger` compiles
// nothing, see palettes/danger.css): the parts add `refused` from their
// state (`invalid` on Handle and ConnectionLine), the one state read in
// React.
//
// ─── MOTION ─────────────────────────────────────────────────────────────────
// A state changes colour at `duration-150`. Nothing moves by transition: the
// engine draws a dragged node, a resized node and the view at the pointer
// every frame, and a transition would make them lag. An animated edge
// (`data-animated`) is dashed; its dashes stand still — a moving dash needs a
// keyframe the theme does not ship (port report). Every duration is a
// numeric `duration-*`, so the motion axis scales it.
//
// ─── COMPARED WITH (S4) ─────────────────────────────────────────────────────
// - a node is `tile.item`'s card without its palette: the same base, line
//   border, rounded-lg and shadow-sm, lifted to `shadow-lg` while dragged,
//   the standalone focus ring (nodes take focus with `keyboard()`) — but
//   not `palette-raised`, which would reset the ring a palette swap on the
//   root gives the selection (a selected node black beside a blue selected
//   edge). Selected, its border and a 1px ring outside it turn `ring` — a
//   canvas has no row to fill with `soft`, and a card filled with `soft`
//   would read as disabled;
// - the root is `foundation.panel`, Data Grid's frame (`sheet.root`);
// - the controls, a toolbar and a panel are the registry's Toolbar root
//   (`foundation.panel`, a 4px inner gap, `p-1`) raised (`foundation.raised`),
//   since they float over the canvas; the controls are a Button Group of
//   icon Clickables, the toggle's pressed state `foundation.current`;
// - the minimap's frame is `foundation.raised`, `layer.panel`'s values
//   (palette-raised, base, a line border, rounded-lg) with the card's light
//   shadow instead of the overlay's;
// - a resize handle's mark on a corner is the `handle` family's
//   (`handle.edgeMark`), Grid Layout's resize mark: a dot, `ring` while
//   pulled or hovered, the `data-handle` axis drawing it. The sides are
//   lines without a mark; their cursors are `split.separator`'s
//   (`ew-resize`, `ns-resize`) and the corners' diagonals;
// - the selection box is `tile.placeholder`'s box (a `ring` border over a
//   faint `ring` fill), solid and 1px: it follows the pointer, it does not
//   stand where something will land; the selection rectangle around the
//   chosen nodes is the same, dashed;
// - an edge label is a chip's type (`text-xs font-medium`) on the canvas's
//   `base` with a `line` stroke, not the chip's `soft`: it lies over the
//   dots and an edge, and a `soft` fill would let them through;
// - focus is the `outline-2 outline-palette-ring` every focusable registry
//   part draws (`foundation.focus`); an edge's focus is its stroke in `ring`,
//   thicker, since an SVG group draws no outline of its own.
//
// Namespace object: a single `graph` export with all members.

import { tv } from "tailwind-variants";
import { foundation } from "./foundation";
import { handle } from "./handle";

// The flow: a panel on the floor (see the header), the box the engine fills
// — the viewport, the background and the edges' layers take its size. It
// names the Tailwind group `flow`, for what the app draws inside to read
// the flow's gestures (`group-data-dragging/flow:`). A default height (`h-96`) so a flow shows before
// the app sizes it; the app's `h-*` or a flex layout replaces it. The
// pointer grabs while the view pans, aims while a connection or a box is
// drawn, and no text is selected while a gesture is under way.
const root = tv({
    base: [
        foundation.panel(),
        `
        group/flow h-96 w-full text-sm
        data-panning:cursor-grabbing
        data-connecting:cursor-crosshair data-selecting:cursor-crosshair
        data-dragging:select-none data-panning:select-none
        data-connecting:select-none data-selecting:select-none
    `,
    ],
});

// The pattern behind the viewport: its marks are drawn in `currentColor`,
// so the text colour is the marks' colour — `line`, quiet on the floor.
const background = tv({ base: "text-palette-line" });

// The pannable, zoomable Viewport, the Nodes' and Edges' layers and a
// NodeResizer's box have no member: they are the engine's boxes (see the
// header), with nothing to draw — the parts wrap them for their name and
// pass the app's className through.

// A node, as a card (see the header). Its content is text at the root's
// size, padded like a card's header row, and never selected by a drag.
// Selected: a `ring` border with a 1px ring outside it. The grab hand at rest
// where it drags — the root marked `data-draggable` (the layer, from
// `drag()` among its features) and not locked (`data-interactive`), as Grid
// Layout's card and DnD's source show it. Dragged: the overlay shadow and
// the grabbing hand.
const node = tv({
    base: [
        foundation.focus(),
        foundation.panel(),
        `
        min-w-32 px-3 py-2 text-sm shadow-sm select-none
        transition-[border-color,box-shadow] duration-150
        data-selected:border-palette-ring data-selected:ring-1
        data-selected:ring-palette-ring
        group-data-draggable/flow:group-data-interactive/flow:not-data-dragging:cursor-grab
        data-dragging:shadow-lg data-dragging:cursor-grabbing
        data-resizing:shadow-lg
    `,
    ],
});

// A sub-flow's parent node (`subflows()`): a dashed region the size the
// document gives it, see-through so the dots show the canvas goes on
// inside it, its children drawn above it. The node's selection, focus and
// cursors.
const group = tv({
    base: [
        foundation.focus(),
        `
        rounded-lg border border-dashed border-palette-line
        select-none transition-[border-color,box-shadow] duration-150
        data-selected:border-solid data-selected:border-palette-ring
        data-selected:ring-1 data-selected:ring-palette-ring
        group-data-draggable/flow:group-data-interactive/flow:not-data-dragging:cursor-grab
        data-dragging:cursor-grabbing
    `,
    ],
});

// A group's name, at its top start corner: secondary text, small.
const groupLabel = tv({
    base: [
        foundation.secondary(),
        "block truncate px-2.5 py-1.5 text-xs font-medium",
    ],
});

// A node's connection point: a small dot on the node's border, the floor's
// `base` inside a `line` stroke, with a larger hit area than it draws (its
// `::after`). One a connection can start or end at aims; hovered it turns
// `ring`. The connection under way starts at the `ring` one
// (`data-connecting`); the one it would end at is filled `ring`
// (`data-valid`) — or turns danger when the flow refuses it (`refused`,
// from the state). Which handles it could end at depends on the
// connection's mode and where it started, which no attribute says, so
// they are not marked beforehand (port report). Focus (with
// `keyboard()` and `connection()`) is the standalone ring.
const port = tv({
    base: [
        foundation.focus(),
        `
        size-2.5 rounded-full border border-palette-line bg-palette-base
        transition-colors duration-150
        after:absolute after:-inset-1.5 after:rounded-full
        data-connectable:cursor-crosshair
        data-connectable:hover:border-palette-ring
        data-connecting:border-palette-ring data-connecting:bg-palette-ring
        data-valid:border-palette-ring data-valid:bg-palette-ring
        data-invalid:border-palette-ring data-invalid:bg-palette-ring
    `,
    ],
});

// An edge: an SVG group, the Tailwind group `edge` its path and hit area
// read. It takes focus with `keyboard()`, and draws it on its path (an SVG
// group has no outline of its own), so its own outline is off. A pointer
// over it can select it.
const edge = tv({ base: "group/edge cursor-pointer outline-none" });

// An edge's line: a `line` stroke, 2 flow units (the zoom scales it),
// brightened towards `contrast` under the pointer. Selected or focused it
// is `ring` and thicker; while one of its ends is moved (`reconnection()`)
// it dims, the connection line drawing where it goes. An animated edge is
// dashed (see the header).
const edgePath = tv({
    base: `
        fill-none stroke-palette-line stroke-2
        transition-[stroke] duration-150
        group-hover/edge:stroke-[color-mix(in_oklch,var(--palette-contrast)_40%,var(--palette-line))]
        data-selected:stroke-palette-ring data-selected:stroke-[2.5px]
        group-focus-visible/edge:stroke-palette-ring
        group-focus-visible/edge:stroke-[3px]
        data-animated:[stroke-dasharray:6_4]
        data-reconnecting:opacity-40
    `,
});

// An edge's hit area: the same path, transparent and wide, under the line,
// so a pointer need not land on 2 units to select the edge (the package
// hits the visible stroke only).
const edgeHit = tv({
    base: "fill-none stroke-transparent stroke-[12px]",
});

// An edge's label, centred on the path's label point: a small chip of text
// on the canvas's `base` (see the header). Selected with its edge, its
// border turns `ring`; a press on it selects the edge.
const edgeLabel = tv({
    base: `
        cursor-pointer rounded-pill border border-palette-line bg-palette-base
        px-1.5 py-0.5 text-xs font-medium text-palette-contrast select-none
        transition-colors duration-150
        data-selected:border-palette-ring
    `,
});

// The connection being drawn: a dashed `ring` line from the handle it
// starts at, solid once a drop would add the edge (`data-valid`); a refused
// one turns danger (`refused`).
const connectionLine = tv({
    base: `
        fill-none stroke-palette-ring stroke-2 [stroke-dasharray:6_4]
        data-valid:[stroke-dasharray:none]
    `,
});

// Where an edge's end is grabbed to move it (`reconnection()`): a
// transparent circle at the end, a faint `ring` disc under the pointer and
// while it moves the end.
const reconnectAnchor = tv({
    base: `
        cursor-move fill-transparent transition-[fill] duration-150
        hover:fill-palette-ring/20 data-reconnecting:fill-palette-ring/20
    `,
});

// The controls: a column of icon buttons in a raised panel (see the
// header), at the canvas's bottom start corner, above the viewport.
const controls = tv({
    base: [foundation.raised(), "absolute bottom-3 start-3 z-10 gap-0.5 p-1"],
});

// The lock: an icon button, pressed (`aria-pressed`) while the flow is
// locked — the `current` mark of a pressed toggle.
const toggleInteractive = tv({ base: foundation.current() });

// A node's or an edge's toolbar: the registry's Toolbar root, raised (see
// the header), its tools in a row. Placed by the engine beside its node or
// at its edge's point.
const toolbar = tv({
    base: [foundation.raised(), "z-10 flex w-fit items-center gap-1 p-1"],
});

// The box selection being drawn (`selection()`): a `ring` box over a faint
// `ring` fill (see the header).
const selectionBox = tv({
    base: "rounded-sm border border-palette-ring bg-palette-ring/15",
});

// The rectangle around the selected nodes: the same box, dashed, which
// drags the selection and, with `keyboard()`, takes focus (its arrows move
// it).
const nodesSelection = tv({
    base: [
        foundation.focus(),
        `
        rounded-lg border border-dashed border-palette-ring
        bg-palette-ring/5 cursor-grab data-dragging:cursor-grabbing
    `,
    ],
});

// A panel of the app's over the canvas (a legend, a palette of nodes, a
// form): raised (see the header), padded, at the canvas's top start corner
// unless placed otherwise.
const panel = tv({
    base: [foundation.raised(), "absolute top-3 start-3 z-10 p-3 text-sm"],
});

// ─── Features ───────────────────────────────────────────────────────────────

// The minimap (`minimap()`): a raised frame (see the header) at the
// canvas's bottom end corner, above the viewport. Its size is the
// package's, in pixels (`width`, `height`).
const minimap = tv({
    base: [foundation.raised(), "absolute end-3 bottom-3 z-10 cursor-pointer"],
});

// A node in the minimap: a `line` box, `ring` while selected. Strokes
// would scale with the map; fills do not.
const minimapNode = tv({
    base: "fill-palette-line transition-[fill] duration-150 data-selected:fill-palette-ring",
});

// What the root does not show, in the minimap: a veil of `contrast` over
// the map, so the view stands out clear.
const minimapMask = tv({ base: "fill-palette-contrast/5" });

// A corner or side a node is resized from (see the header). A corner is a
// hit area of a resize handle's size, centred on the corner, drawing the
// handle's mark (`resizeMark`); a side is a thin strip along the side,
// `ring` while hovered, pulled or focused. Their cursors say which way they
// move; a handle's own `direction` narrows a corner to one axis. Focus
// (with `keyboard()`) is the standalone ring.
const resizeHandle = tv({
    base: [
        foundation.focus(),
        `
        group/handle flex items-center justify-center rounded-full
        transition-colors duration-150
        data-[position=top-left]:size-3 data-[position=top-right]:size-3
        data-[position=bottom-left]:size-3 data-[position=bottom-right]:size-3
        data-[position=top]:h-1.5 data-[position=bottom]:h-1.5
        data-[position=left]:w-1.5 data-[position=right]:w-1.5
        data-[variant=line]:hover:bg-palette-ring
        data-[variant=line]:data-resizing:bg-palette-ring
        data-[position=top]:cursor-ns-resize data-[position=bottom]:cursor-ns-resize
        data-[position=left]:cursor-ew-resize data-[position=right]:cursor-ew-resize
        data-[position=top-left]:cursor-nwse-resize
        data-[position=bottom-right]:cursor-nwse-resize
        data-[position=top-right]:cursor-nesw-resize
        data-[position=bottom-left]:cursor-nesw-resize
        data-[direction=horizontal]:cursor-ew-resize
        data-[direction=vertical]:cursor-ns-resize
    `,
    ],
});

// The mark on a corner: the `handle` family's mark for a card's edge — a
// dot with a 40% floor at rest, `ring` while its handle is hovered or
// pulled — so the `data-handle` axis draws it, as on a Grid Layout card.
const resizeMark = handle.edgeMark;

// A connection the flow refuses: the danger palette, added by Handle and
// ConnectionLine from their state (see the header).
const refused = tv({ base: "palette-danger" });

export const graph = {
    root,
    background,
    node,
    group,
    groupLabel,
    port,
    edge,
    edgePath,
    edgeHit,
    edgeLabel,
    connectionLine,
    reconnectAnchor,
    controls,
    toggleInteractive,
    toolbar,
    selectionBox,
    nodesSelection,
    panel,
    minimap,
    minimapNode,
    minimapMask,
    resizeHandle,
    resizeMark,
    refused,
};
