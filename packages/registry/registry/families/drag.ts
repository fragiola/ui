// Family `drag` — drag and drop: a drag source (a draggable, a sortable item,
// a swappable item), its drag handle, a drop target, a sortable list's
// container, the overlay that follows the pointer, and the refused drop.
// Consumer: ui/dnd (the styled layer over @fragiola/dnd-react).
//
// Decisions in docs/architecture.md §2 (style families, tv with zero
// variants), §1 (palettes) and §5 (special components, S1–S8). DnD's
// wrappers render no element of their own: each adds its behaviour to the
// one element it wraps, and emits its state there as `data-dnd-*`
// attributes (`data-dnd-dragging`, `data-dnd-disabled`, `data-dnd-handle`,
// `data-dnd-active`, `data-dnd-over`, `data-dnd-refused`,
// `data-dnd-sorting`, `data-dnd-swap-target`). Every member reads that
// state with Tailwind data variants — one exception, the refused drop (see
// `refused`). The names are the package's, namespaced: an element that is
// also another library's part (a Grid Layout item, a Dockable tab) keeps
// its own `data-dragging` apart.
//
// ─── THE ELEMENT IS THE APP'S ───────────────────────────────────────────────
// A wrapper wraps any element — a list row, a card, a registry Badge — so a
// member never gives it a body (no fill, no border, no padding): it adds
// what dragging means, and the look travels with the element. The bodies
// here are `list` and `item`, the list and the row a page shows when it has
// none of its own (Template.Simple's), plain elements the app puts inside a
// wrapper.
//
// ─── STRUCTURAL STYLE WINS ──────────────────────────────────────────────────
// The core moves a dragged element, and a sort's or a swap's neighbours, with
// the CSS `translate` property (never `transform`), and places the overlay
// with `position: fixed`, `left`, `top`, `width`, `height`, `box-sizing` and
// `pointer-events: none`. No member sets those: a `translate-*`, a `w-*` or
// a `fixed` there would fight the core. The lift of a held source uses the
// separate `scale` property, which composes with `translate` (the package's
// styling guide). The stacking (`z-index`) is left to the app by the
// package, so the held source and the overlay take one here.
//
// ─── MOTION ─────────────────────────────────────────────────────────────────
// Nothing transitions `translate` while it follows the pointer: it would lag.
// A draggable glides home on a cancel (a transition on `translate` at rest,
// the package's "gliding home"); a sort's neighbours glide aside only while
// `data-dnd-sorting` is on, which the core removes in the frame of the drop,
// so the drop itself never animates (the package's "animating the shifts");
// a swap's target glides while it is `data-dnd-swap-target`. Every duration
// is a numeric `duration-*`, so the motion axis scales it (`none` and
// `prefers-reduced-motion` make it instant).
//
// ─── PALETTES ───────────────────────────────────────────────────────────────
// Sources, handles, targets and lists paint from the palette in scope. Two
// members declare one: the overlay, a card on the overlay tier
// (`foundation.overlay`, `palette-raised`) — it is portalled into the
// document's body, out of the app's palette scope, so it brings its own — and
// `refused`, `palette-danger`. A palette is a plain class, not a utility, so
// Tailwind cannot put it behind a variant (`data-dnd-refused:palette-danger`
// compiles nothing, see palettes/danger.css): Droppable adds `refused` from
// its state, the one state read in React (Grid Layout's `refused`).
//
// ─── COMPARED WITH (S4) ─────────────────────────────────────────────────────
// - a held source is a Grid Layout item held (`tile.item`): `shadow-lg`,
//   `scale-102`, `cursor-grabbing`, the grab cursor only when it has no drag
//   handle;
// - the drag handle is Grid Layout's (`tile.dragHandle`): Clickable's `icon`
//   fill at `size-6`, secondary text at rest, `size-icon`, `soft` with
//   `contrast` text while hovered or held, dimmed when its source cannot
//   drag. The `handle` family is the resize handle's bar and mark, drawn by
//   the `data-handle` axis; a drag handle is a grip button, so it is
//   `tile.dragHandle`'s, not `handle`'s;
// - a drop target under an accepted source is the libraries' drop outline:
//   `dock.dropIndicator`'s and Grid Layout's placeholder's 2px `ring` stroke,
//   dashed, over a `ring/15` fill (File Upload's drop zone too). It is an
//   outline drawn inside the edge, not a border, so it never moves the
//   target's geometry. While a drag it would accept runs elsewhere, the
//   same outline at half strength says "you can drop here";
// - a sortable list with no item is the drop outline at rest in `line`,
//   `ring` while a sort it takes part in runs (the gap a list keeps open);
// - the overlay is `tile.dragPreview`: a card on the overlay tier;
// - a disabled source dims as `foundation.disabled` does (its values, in the
//   package's vocabulary);
// - focus is the `outline-2 outline-palette-ring` every focusable registry
//   part draws (`foundation.focus`): a wrapper makes its element a tab stop.
//
// Namespace object: a single `drag` export with all members.

import { tv } from "tailwind-variants";
import { foundation } from "./foundation";

// What every drag source shares (see the header): a tab stop with the
// registry's focus ring, no text selection, the grab cursor unless a drag
// handle inside it is where it drags from; held — by a pointer or the
// keyboard — it lifts over its neighbours (`shadow-lg`, `scale-102`, above
// them — `relative`, so its `z-10` stacks it in a plain block list too, over
// the neighbours the core shifts) with the grabbing cursor, and the lift is what marks it: the core
// focuses the source a press grabs, and a ring around a moving card would
// only trail it, so the ring waits for the drop (`outline-0` keeps the
// focus member's style, and the ring is back once the drag ends). Disabled,
// it dims.
const source = tv({
    base: [
        foundation.focus(),
        `
        data-dnd-dragging:focus-visible:outline-0 select-none
        not-data-dnd-disabled:not-data-dnd-dragging:not-has-data-dnd-handle:cursor-grab
        data-dnd-dragging:relative data-dnd-dragging:z-10
        data-dnd-dragging:cursor-grabbing
        data-dnd-dragging:shadow-lg data-dnd-dragging:scale-102
        data-dnd-disabled:cursor-not-allowed data-dnd-disabled:opacity-50
    `,
    ],
});

// A draggable: a source that glides home when its drag is cancelled (a
// transition on `translate` at rest), never while it follows the pointer.
const draggable = tv({
    extend: source,
    base: `
        not-data-dnd-dragging:transition-[translate,scale,box-shadow,opacity]
        not-data-dnd-dragging:duration-200 not-data-dnd-dragging:ease-out
        data-dnd-dragging:transition-[scale,box-shadow]
        data-dnd-dragging:duration-150
    `,
});

// A sortable item: a source whose neighbours glide aside while their group
// sorts (`data-dnd-sorting`), and only then, so the drop never animates; the
// held item follows the pointer with no `translate` transition.
const sortable = tv({
    extend: source,
    base: `
        transition-[scale,box-shadow,opacity] duration-150 ease-out
        data-dnd-sorting:not-data-dnd-dragging:transition-[translate,scale,box-shadow,opacity]
        data-dnd-sorting:not-data-dnd-dragging:duration-200
    `,
});

// A swappable item: a source and a target. The item it would swap with now
// (`data-dnd-swap-target`, written by the core) glides into the source's
// place and shows the drop outline.
const swappable = tv({
    extend: source,
    base: `
        transition-[scale,box-shadow,opacity] duration-150 ease-out
        data-dnd-swap-target:transition-[translate,scale,box-shadow,opacity]
        data-dnd-swap-target:duration-200
        data-dnd-swap-target:outline-2 data-dnd-swap-target:-outline-offset-2
        data-dnd-swap-target:outline-dashed
        data-dnd-swap-target:outline-palette-ring
    `,
});

// A source an overlay shows instead (`translate={false}`): it stays in the
// list, shifted to where it would land, as its own placeholder — no lift,
// dimmed; it does not follow the pointer, so it glides from slot to slot as
// its neighbours do. Added by the source parts when `translate` is false,
// after the source's member, so cn lets these win over the lift.
const placeholder = tv({
    base: `
        data-dnd-dragging:z-auto data-dnd-dragging:scale-100
        data-dnd-dragging:shadow-none data-dnd-dragging:opacity-50
        data-dnd-sorting:data-dnd-dragging:transition-[translate,opacity]
        data-dnd-sorting:data-dnd-dragging:duration-200
    `,
});

// Where its source drags from, and the source's tab stop: Grid Layout's drag
// handle in the package's vocabulary (see the header). Lit while hovered or
// while its source is held (its focus ring waiting for the drop, as its
// source's does); dimmed, with no cursor, while its source cannot be
// dragged. The package sets its `touch-action`.
const handle = tv({
    base: [
        foundation.focus(),
        `
        inline-flex size-6 shrink-0 items-center justify-center rounded-md
        text-palette-accent/85 transition-colors duration-150
        [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-icon
        not-data-dnd-disabled:hover:bg-palette-soft
        not-data-dnd-disabled:hover:text-palette-contrast
        data-dnd-dragging:bg-palette-soft data-dnd-dragging:text-palette-contrast
        data-dnd-dragging:focus-visible:outline-0
        data-dnd-disabled:opacity-50
        not-data-dnd-disabled:not-data-dnd-dragging:cursor-grab
        data-dnd-dragging:cursor-grabbing
    `,
    ],
});

// A drop target (see the header): nothing at rest; while a drag it would
// accept runs (`data-dnd-active`), the drop outline at half strength; while
// an accepted source is over it (`data-dnd-over`) — or one it refuses
// (`data-dnd-refused`, danger, see `refused`) — the full outline and the
// `ring/15` fill. A disabled one dims.
const droppable = tv({
    base: `
        transition-[outline-color,background-color,opacity] duration-150
        data-dnd-active:outline-2 data-dnd-active:-outline-offset-2
        data-dnd-active:outline-dashed data-dnd-active:outline-palette-ring/50
        data-dnd-over:outline-2 data-dnd-over:-outline-offset-2
        data-dnd-over:outline-dashed data-dnd-over:outline-palette-ring
        data-dnd-over:bg-palette-ring/15
        data-dnd-refused:outline-2 data-dnd-refused:-outline-offset-2
        data-dnd-refused:outline-dashed data-dnd-refused:outline-palette-ring
        data-dnd-refused:bg-palette-ring/15
        data-dnd-disabled:opacity-50
    `,
});

// A sortable list's container (`SortableGroup`): it never takes a shifted
// item as its scroll anchor (Firefox would scroll it back by the shift, the
// package's guide). With no item, it keeps a drop area open — the drop
// outline in `line`, `ring` while a sort it takes part in runs — so an item
// can be sorted into it. A disabled one dims.
const sortableGroup = tv({
    base: `
        [overflow-anchor:none]
        empty:min-h-12 empty:rounded-lg empty:outline-2
        empty:-outline-offset-2 empty:outline-dashed empty:outline-palette-line
        empty:transition-[outline-color] empty:duration-150
        data-dnd-sorting:empty:outline-palette-ring
        data-dnd-disabled:opacity-50
    `,
});

// What follows the pointer while a drag runs (`DragOverlay`): a lifted card
// on the overlay tier (see the header), above the page. The core sets its
// box; its content is the app's.
const overlay = tv({
    base: [
        foundation.overlay(),
        `
        z-50 flex items-center gap-2 px-3 text-sm font-medium scale-102
        [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-icon
    `,
    ],
});

// A list the app sorts when it has none of its own: a column of items with
// the spacing scale's gap (`flex-row` on it lays a horizontal list out).
// Template.Simple's list is this.
const list = tv({ base: "flex flex-col gap-2" });

// A row a list shows when the app has none of its own: a card on the raised
// tier, its content in a row, a drag handle at its inline start closer to
// the edge (Grid Layout's card header). Template.Simple's items are these.
const item = tv({
    base: [
        foundation.raised(),
        `
        flex min-h-10 items-center gap-2 px-3 py-1.5 text-sm
        has-data-dnd-handle:ps-1.5
        [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-icon
    `,
    ],
});

// A drop the target refuses: the danger palette, added by Droppable from its
// state (see the header).
const refused = tv({ base: "palette-danger" });

export const drag = {
    draggable,
    sortable,
    swappable,
    placeholder,
    handle,
    droppable,
    sortableGroup,
    overlay,
    list,
    item,
    refused,
};
