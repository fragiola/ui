# Port Report — Epic #201: DnD, the Sixth Special Component

## Summary

Two issues, one Epic: DnD (`@fragiola/dnd-react`, published at 0.1.2) arrives in the
registry as the sixth **styled layer over a published package**, under the special
component rules S1–S8. None of them had to change.

1. **Issue #199**: the `drag` family, the styled parts (the package's `Draggable`,
   `Droppable`, `Sortable`, `SortableGroup`, `Swappable`, `DragHandle` and `DragOverlay`,
   each imported from its own entry, plus a `List` and an `Item`), the `dnd` item pinned
   to `^0.1.2` on every base, the release-age exclusion for the package and its core at
   0.1.2, and `tests/drag.test.ts`.
2. **Issue #200**: `Dnd.Template.Simple` (a sortable list), four public examples (`dnd`,
   `dnd-drop-zones`, `dnd-swappable`, `dnd-board`) each used by `check:embeds`, three
   scenarios (`dnd-template-simple`, `dnd-parts`, `dnd-matrix`), the docs page, the
   Special overview row and sidebar entry, the architecture update and this report.

## Baseline vs result

The baseline is the package's own styling guide (`../dnd/site/docs/guides/styling.mdx`
and `animating-shifts.mdx`): the packages ship no CSS, and each example writes its lift,
its drop zones, its placeholder and its transitions in its own classes.

| | the package's examples | Fragiola |
|---|---|---|
| Styled layer | per example: a lift, a drop zone's outline, a placeholder, a shift transition | 1 family: `drag.ts`, 12 `tv()`, for every drag |
| Shape tokens | none of its own; whatever each example picks | 0: the spacing scale, `rounded-lg`, the six roles, the elevation and motion axes |
| States with a look | dragging, over, refused (by example) | every documented `data-dnd-*` state (below) |
| A source shown by an overlay | an example's `opacity-50 border-dashed` | the `placeholder` member, added when `translate={false}` |
| Drop animation | the guide's scoped rule, written by hand | built into `sortable` and `draggable` |

## Reuse (S4)

| Value | Shared with | Note |
|---|---|---|
| `shadow-lg`, `scale-102`, `cursor-grabbing`, the grab cursor only without a handle | `tile.item` held | a held source; pinned by a test |
| `size-6`, `rounded-md`, secondary text, `size-icon`, `soft` + `contrast` while hovered or held, `opacity-50` when it cannot drag | `tile.dragHandle` | the drag handle; pinned by a test |
| 2px `ring` stroke, dashed, over `ring/15` | `dock.dropIndicator`, `tile.placeholder`, `file.dropZone` | a drop target under a source, a swap's target, an empty list while it sorts |
| `foundation.overlay` (`palette-raised`, `shadow-lg`), `text-sm font-medium` | `tile.dragPreview` | the overlay |
| `foundation.raised` | `tile.item` at rest | `Item` |
| `foundation.focus` | every focusable registry part | sources and the handle |
| `opacity-50`, `cursor-not-allowed` | `foundation.disabled` | a disabled source, in `data-dnd-disabled`; pinned by a test |
| `palette-danger` added from state, last | `tile.refused`, `file.rejected` | a refused drop |

**Not shared, and why:**

- **The `handle` family.** It is a resize handle's bar and its mark, drawn by the
  `data-handle` axis; a drag handle is a grip button that starts a drag. The Epic's
  "the grip is the `handle` family's" became Grid Layout's drag handle (`tile.dragHandle`),
  the registry's one grip, and the test pins those values instead.
- **A border for the drop outline.** `dock.dropIndicator` and the placeholder are boxes of
  their own; a drop target here is the app's element, whose border and size the layer must
  not change. The outline is an `outline` inset by its width (`-outline-offset-2`).
- **The tree's drop indicator** is a line between rows; a sortable list's gap here is the
  space the core opens by shifting the neighbours, so it draws no line. The empty list
  keeps a dashed `line` area instead, `ring` while it sorts.

## The `drag` family

| member | part | reads |
|---|---|---|
| `draggable` | `Draggable` | `data-dnd-dragging`, `data-dnd-disabled`, a handle inside (`data-dnd-handle`) |
| `sortable` | `Sortable` | the same, and `data-dnd-sorting` (the shift transition) |
| `swappable` | `Swappable` | the same, and `data-dnd-swap-target` (the glide and the outline) |
| `placeholder` | a source with `translate={false}` | `data-dnd-dragging`: no lift, dimmed |
| `handle` | `DragHandle` | `data-dnd-dragging`, `data-dnd-disabled`, hover |
| `droppable` | `Droppable` | `data-dnd-active`, `data-dnd-over`, `data-dnd-refused`, `data-dnd-disabled` |
| `sortableGroup` | `SortableGroup` | `:empty`, `data-dnd-sorting`, `data-dnd-disabled` |
| `overlay` | `DragOverlay` | |
| `list`, `item` | `List`, `Item` | a handle inside the item (`data-dnd-handle`) |
| `refused` | `Droppable`, from `state.refused` | |

Zero variants, no geometry on the elements the core moves or places, no body on the
wrapped elements, no `translate` transition while a source follows the pointer, logical
inline axis: `tests/drag.test.ts` pins it.

## Decisions

- **Family name `drag`, item `dnd`, namespace `Dnd`** (the Epic's). The family file is
  `families/drag.ts`; no ui file shares the basename.
- **One `parts.tsx`, each part from its own entry.** The parts are short; the file
  imports `@fragiola/dnd-react/draggable`, `/droppable`, `/sortable`, `/swappable` and the
  root (for `DragOverlay`, which only the root exports). `DragHandle` comes from
  `/draggable`; every source entry re-exports the same part. As architecture §3 accepts,
  the one `Dnd` namespace costs tree-shaking between the parts of the layer itself.
- **The wrappers set no `data-slot`.** A first cut gave each wrapper one; the package's
  wrapper passes the prop on to the element it wraps, where it replaced the element's own
  (an `Item`'s `dnd-item` became `dnd-sortable`), and any registry component wrapped would
  lose its slot the same way. `check:embeds` caught it. The package's `data-dnd-part`
  names the part; the elements a part draws itself (the grip, the overlay's box, `List`,
  `Item`) carry a slot.
- **`List` and `Item` are parts.** The template may have no style of its own, and the
  wrappers give no body: a list and a row needed a member each. Both are plain elements,
  as Grid Layout's `Header`, `Title` and `Content`.
- **A source shown by an overlay is its own placeholder.** When `translate` is `false` the
  source parts add `placeholder` after their member, and `cn` lets it win over the lift
  (no `shadow-lg`, no `scale`, `opacity-50`).
- **The focus ring waits for the drop.** The core focuses the source a press grabs, so a
  pointer drag drew the ring around the moving card. `data-dnd-dragging:focus-visible:outline-0`
  keeps the focus member's style and brings the ring back when the drag ends; the lift
  marks the held source meanwhile, for the keyboard too. The handle does the same, since
  with one the handle holds the focus.
- **A held source is `relative`.** Its `z-10` would do nothing on a static block (a plain
  `ul` of `li`): the core shifts the neighbours with `translate`, and the held item would
  slide under the later ones. `relative` gives it a stacking position without moving it,
  and the geometry test allows exactly that class (the final review's finding).
- **The template sorts within its one list.** A move from or into another group is left
  alone; a board composes the parts (`moveBetween`), as the `dnd-board` example does.
- **The default grip is a `button`.** Grid Layout's handle could not be one (its package
  exempts buttons); DnD exempts a control inside the activator, not the activator itself,
  and its own docs use a button handle. With a child of its own, the app's element is the
  handle.
- **Template.Simple** has seven props (`items`, `onReorder`, `children`, `itemKey`,
  `itemLabel`, `handle`, `className`), the ceiling; the group's props are forwarded, and
  `group`, `strategy`, `scope`, `space` and `disabled` reach the items too. Its content is
  a `children` function, as Grid Layout's, rather than the Epic's suggested `renderItem`.
  Its group name is `useId()`'s unless given. It reorders only within its own group.
- **Examples and scenarios.** Examples: the template; drop zones with a refusing folder
  and an announcer; swappable tiles; a board of two scrolling lists with handles and an
  overlay. Scenarios: the template in three shapes (strings, objects with content, a
  horizontal handle-less row), every part and state, and the axes matrix.
- **`check:embeds` drives every example**: a row sorted by its grip with the mouse and
  from the keyboard; a document refused by Images (in danger) and not dropped, an image
  dropped there with the outline shown, a drop announced; two tiles swapped; a card moved
  into the other list with the overlay in the body during the drag and gone after.

## Package limits

- **`DragHandle` and `DragOverlay` pass on only their own props.** Unlike the other
  wrappers, an `aria-label` or a `data-slot` given to them is dropped, so the layer names
  its grip and slots the overlay's box only when it draws them; a child or a `render` the
  app gives names itself.
- **Palettes meet without `cn` on a wrapped element.** The wrapper joins the element's own
  `className` and its own, so a palette class on a drop target's child and the refused
  drop's `palette-danger` are decided by the stylesheet's order. The layer reads a palette
  on `Droppable`'s `className` (merged by `cn`), and the docs say so.
- **Pixels against the density axis — the fourth package.** The keyboard step
  (`keyboard={{ step }}`, 25px) and the activation distance (3px) are pixels. Tree's
  `indentation`, Grid Layout's `rowHeight`/`gap`/`padding` and Data Grid's column widths
  are the same limit.
- **The overlay leaves the subtree.** It is portalled into the document's `body`, so a
  palette class or a design axis set on an ancestor inside the app does not reach it; it
  brings `palette-raised`, and follows what is set on `<html>`.
- **No generic type.** S3's "forward the generic type" has nothing to forward: the
  package's wrappers take none (`data` is `unknown`).

## Verification

- `pnpm check`, `pnpm typecheck` (both bases), `pnpm test` (the compile guard covers
  `drag.ts`; `drag.test.ts` pins the family, the parts and the template), `pnpm build`.
- `pnpm registry:build`: `dist/r/dnd.json` and `dist/r/base/dnd.json` depend on exactly
  `@fragiola/dnd-react@^0.1.2`; `pnpm registry:smoke` passes in all four scaffolds on both
  bases.
- `pnpm site:export --base /ui`: valid against contract v1.9 (121 pages, 139 examples);
  `check:embeds`: every example passes in the frame on both bases, and the four DnD
  examples' drags answer.
- Playwright on the scenarios: light and dark, a surface-ring palette, compact and
  spacious density, RTL (the grip on the right), radius flat and full, text large,
  elevation, motion none; mid-drag screenshots of the drop outline, the refused danger and
  the board's overlay; no console errors.

## Follow-ups

- **In `../dnd`**: `DragHandle` and `DragOverlay` forwarding the rest of their props as the
  other wrappers do would let the layer name a handle child and slot any overlay; joining
  class names with a merge hook (or exposing the element's class) would let a palette on
  the child give way to the refused drop's.
- **A pixel option against a density** (see Package limits): an ecosystem-wide answer is
  a proposal for the guidelines.
- **The Create page's special band** gains DnD in the series' final Epic.
