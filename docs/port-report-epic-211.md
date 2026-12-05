# Port Report — Epic #211: Flow, the Ninth Special Component

## Summary

Three issues, one Epic: Flow (`@fragiola/flow-react`, published at 0.1.0 the day this
Epic ran) arrives in the registry as the ninth **styled layer over a published package**,
under the special component rules S1–S8. None of them had to change.

1. **Issue #208**: the `graph` family, the styled core parts (the package's `Root`,
   `Viewport`, `Background`, `Nodes`, `Node`, `Handle`, `Edges`, `Edge`, `EdgePath`,
   `EdgeLabel`, `ConnectionLine`, `ReconnectAnchor`, `Controls`, `ZoomIn`, `ZoomOut`,
   `FitView`, `ToggleInteractive`, `NodeToolbar`, `EdgeToolbar`, `SelectionBox`,
   `NodesSelection`), the layer's `EdgeHit`, `Group`, `GroupLabel` and `Panel`, the
   controls composed from Clickable and Button Group, the `flow` item pinned to `^0.1.0`
   on every base, the release-age exclusion for the package and its core at 0.1.0, and
   `tests/graph.test.ts`.
2. **Issue #209**: the feature pieces — the `/minimap` entry's `MiniMap`, `MiniMapNode`
   and `MiniMapMask` and the `/resize` entry's `NodeResizer` and `ResizeHandle`, each in
   `ui/flow/features/` importing only its own entry — and the members for every feature
   state: selection, drag, connection, reconnection, sub-flows and the keyboard add no
   part (their states are the core parts' `data-*`), so they are styled there.
3. **Issue #210**: `Flow.Template.Simple`, six public examples (`flow`,
   `flow-node-editor`, `flow-sub-flows`, `flow-minimap`, `flow-resize-toolbars`,
   `flow-keyboard`) each driven by `check:embeds`, three scenarios
   (`flow-template-simple`, `flow-parts`, `flow-matrix`), the docs page, the Special
   overview row and sidebar entry, the architecture update and this report.

## Baseline vs result

| | the package | Fragiola |
|---|---|---|
| Styled layer | none: `data-flow-part` and `data-*` state on every element | 1 family: `graph.ts`, 23 `tv()` |
| Controls | buttons that render only their children | a vertical Button Group of icon Clickables, with icons and names |
| Pieces of the app's | — | `EdgeHit`, `Group`, `GroupLabel`, `Panel` |
| Features | entries with their parts (`/minimap`, `/resize`) | one file per entry, each importing only it |
| Shape tokens | — | 0: the spacing scale, `rounded-lg`/`rounded-md`, the six roles, the axes |
| Words | none | English defaults: the controls' names, "Input", "Output", "Minimap", "Flow" |

## Reuse (S4)

| Value | Shared with | Note |
|---|---|---|
| `foundation.panel` | `sheet.root` | the root: the canvas framed as Data Grid's; pinned by a test |
| `foundation.raised` without `palette-raised` + `data-dragging:shadow-lg` | `tile.item` | a node; pinned by a test |
| `palette-raised`, base, `line` border, `rounded-lg` | `layer.panel`, the Toolbar root | the controls, the toolbars, a panel, the minimap; pinned by a test |
| `flex w-fit items-center gap-1 p-1` | the Toolbar root | a node's and an edge's toolbar |
| `handle.edgeMark` | `tile.resizeMark` | a resize corner's mark; the `data-handle` axis draws it; pinned by a test |
| `ns-resize`, `ew-resize` and the diagonals | `split.separator`, `tile.resizeHandle` | the resize handles' cursors |
| a `ring` border over a faint `ring` fill | `tile.placeholder`, `dock.dropIndicator` | the selection box (solid, 1px) and the selection rectangle (dashed) |
| `foundation.focus` | every focusable registry part | a node, a group, a handle, the selection rectangle, a resize handle |
| `foundation.current` | a pressed Toggle | the lock while the flow is locked |
| `foundation.secondary` | descriptions, captions | a group's label |
| `color-mix(in oklch, contrast 40%, line)` | `handle.target`'s `ide` hover | an edge under the pointer |
| `palette-danger` from the state | `tile.refused`, `query` | a refused handle and connection line; pinned by a test |

**Not shared, and why:**

- **`palette-raised` on a node.** `tile.item` is raised, and a node started so. A raised
  palette declares all six roles, so it reset the `ring` a palette swap on the root gives
  the selection: in `palette-surface-blue` a selected edge was blue and a selected node
  black. A node is now a card in the canvas's palette that stands apart by its border and
  its shadow, the way the Create page's cards share their frame's surface
  (`visual-language.md`, "Surfaces").
- **The chip's `soft` on an edge label.** A label lies over the dots and an edge: a `soft`
  fill let them through. It keeps the chip's type (`text-xs font-medium`) on `base` with a
  `line` stroke.
- **The selected fill.** A selected row is `soft` (`foundation.selected`), but a canvas has
  no row and a card filled with `soft` reads as disabled: a selected node is the `ring`
  border and a 1px ring outside it, "on" in `ring` as everywhere.
- **An edge's focus ring.** An SVG group draws no outline of its own: a focused edge is its
  line in `ring`, thicker (`group-focus-visible/edge`).

## The `graph` family

| member | part | reads |
|---|---|---|
| `root` | `Root` | `data-panning`, `data-connecting`, `data-selecting`, `data-dragging` |
| `background` | `Background` | — (its marks are `currentColor`) |
| `node` | `Node` | `data-selected`, `data-dragging`, `data-resizing`, focus |
| `group`, `groupLabel` | `Group`, `GroupLabel` | `data-selected`, `data-dragging`, focus |
| `port` | `Handle` | `data-connectable`, `data-connecting`, `data-valid`, `data-invalid`, focus; `refused` from `invalid` |
| `edge`, `edgePath`, `edgeHit` | `Edge`, `EdgePath`, `EdgeHit` | `data-selected`, `data-animated`, `data-reconnecting`, the edge's hover and focus |
| `edgeLabel` | `EdgeLabel` | `data-selected` |
| `connectionLine` | `ConnectionLine` | `data-valid`; `refused` from `invalid` |
| `reconnectAnchor` | `ReconnectAnchor` | `data-reconnecting` |
| `controls`, `toggleInteractive` | `Controls`, `ToggleInteractive` | `aria-pressed` (`current`) |
| `toolbar` | `NodeToolbar`, `EdgeToolbar` | — |
| `selectionBox`, `nodesSelection` | `SelectionBox`, `NodesSelection` | `data-dragging`, focus |
| `panel` | `Panel` | — |
| `minimap`, `minimapNode`, `minimapMask` | `MiniMap`, `MiniMapNode`, `MiniMapMask` | `data-selected` |
| `resizeHandle`, `resizeMark` | `ResizeHandle` | `data-position`, `data-variant`, `data-direction`, `data-resizing`, focus |
| `refused` | Handle, ConnectionLine | their state's `invalid` |

The Viewport, the Nodes' and Edges' layers and a NodeResizer's box have no member: they
are the engine's boxes. The members that would have been empty were dropped (a `tv()`
with an empty base returns `undefined`, which a guard's `split` cannot read).

## Package limits

Recorded as the package's, never patched from here (`../flow` is untouched):

- **No element marks a sub-flow's parent.** A node with children carries nothing a style
  can read, so the layer adds `Flow.Group` (the package's `Node` with the `group` member)
  for the app to pick where it draws a group.
- **An edge is hit on its visible stroke only** (`pointer-events: visibleStroke` on the
  group). The styled `Edge` draws a transparent 12-unit `EdgeHit` under its `EdgePath`
  unless given children.
- **Which handles a connection could end at is not an attribute.** It depends on the
  connection's mode (`strict`, `loose`) and where it started; the handles show it only
  once the pointer reaches one (`data-valid`, `data-invalid`).
- **An animated edge's dash stands still.** The package marks it `data-animated` and leaves
  the animation to the app's CSS; a moving dash needs a keyframe the theme does not ship,
  and the layer adds none to `global.css`.
- **The canvas is in flow units, the minimap in pixels.** The background's gap and size,
  the keyboard's step and the positions are flow units the zoom scales; the minimap's
  `width` and `height` are pixels. Density reaches what is drawn in CSS (the nodes'
  padding, the handles, the labels, the controls), not those.
- **The canvas does not mirror.** A flow's x grows to the right in both directions: the
  handles' `side` and the resize corners are physical, and `dir="rtl"` does not move them.
  The panels over the canvas (the controls, the minimap, a Panel) sit on logical sides.

## Decisions

- **Item `flow`, namespace `Flow`, family `graph`**, as the Epic set.
- **Files**: the core parts in `ui/flow/parts.tsx`, the controls in `controls.tsx`, the
  layer's pieces in `layout.tsx`, the feature parts in `features/minimap.tsx` and
  `features/resize.tsx` (each importing only its entry), the template in `templates/`.
- **The namespace keeps every part, the template's default features included.** The
  `Flow` object references the template, which imports the feature entries it installs by
  default; as for every special (Pivot Table's `dragAndDrop()`), an app that imports `Flow`
  gets them. The core parts' files import no feature entry, and each feature piece only
  its own (`tests/graph.test.ts`).
- **Template.Simple's seven props**: `defaultNodes`, `defaultEdges`, `renderNode`,
  `controls`, `minimap`, `aria-label`, `className`; everything else forwarded to the Root.
  The node types it knows are the Epic's "a default and an input/output node", plus
  `group` for sub-flows.
- **A default height** (`h-96`) on the root, so a flow shows before the app sizes it; the
  app's `h-*` or a flex layout replaces it.
- **Pre-marking the handles a connection could end at was dropped** (the limit above):
  outlining every `data-connectable-end` handle marked handles the connection cannot reach.

## Verification

- `pnpm check`, `pnpm typecheck` (both bases), `pnpm test` and `pnpm build`.
- `pnpm registry:build` and `pnpm registry:smoke`: `flow.json` and `base/flow.json` depend
  on exactly `@fragiola/flow-react@^0.1.0`; the four scaffolds install it on both bases.
- Every `graph` class compiled once against the registry's stylesheet: each produced its
  rule (`stroke-[color-mix(…)]` a stroke colour, `stroke-2` a width, the `group/flow` and
  `group/edge` variants their selectors).
- `pnpm --filter examples-react check:embeds` on both bases, with screenshots of every
  example in both themes; the scenarios looked at in both themes, under RTL and compact
  density.
- `pnpm site:export --base /ui --out <dir>`: valid against contract v1.9.

## Follow-ups

- The Create page's special band (the final Epic of this series).
- A moving dash for animated edges, if the theme ever ships a keyframe for it.
