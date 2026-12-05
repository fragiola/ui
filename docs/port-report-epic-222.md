# Port Report — Epic #222: Every Special Component in the Create Band, One Design Across Special

## Summary

Two issues, one Epic, no new package and no new dependency: the Special section is
complete and reads as one system.

1. **Issue #220**: the Create page's band shows all eleven special components — Dockable,
   Data Grid, Grid Layout, Tree and Splitter (one panel, as before), Event Calendar, Flow,
   Query Builder, Gantt, Pivot Table and DnD — in three rows of the masonry's ten columns,
   ten panels two to four columns wide. One file per panel under
   `examples/react/src/create/preview/band/`, with its sample data. `check:create` finds
   each component by its root's `data-slot`, checks it spans its panel, the rows on the
   grid and nothing clipped, at the default design and again at the largest density and
   type scale with full radius and RTL.
2. **Issue #221**: the audit of the eleven families idea by idea, one value per shared
   idea, `foundation.grip`, `tests/special.test.ts`, Dockable's missing matrix scenario,
   and the two checks the earlier Epics asked for (Flow's states, Gantt's critical path).

## The band

| row | panels (columns) |
|---|---|
| 1 | Dockable (3), Data Grid (2), Grid Layout (3), Tree · Splitter (2) — unchanged |
| 2 | Event Calendar (4), Flow (3), Query Builder (3) |
| 3 | Gantt (4), Pivot Table (4), DnD (2) |

A component whose root draws a frame (Data Grid, Splitter, Flow, Gantt) gives it up, so
the panel's border is the only one. A component that sits in a surface (Query Builder,
Pivot Table, Event Calendar, DnD's board) takes the panel's `p-3` inset; a frame inside it
(the pivot's table, the calendar's grid) stays, since it sets a part apart from the
controls above it. DnD renders no element of its own, so its panel is a three-list board
of its parts and `check:create` asks for its lists, items and handles instead of a root
at full width.

## The audit

Every idea two or more families express, the values found, and where it landed:

| idea | before | after |
|---|---|---|
| the grip | the same classes spelled in `tile.dragHandle`, `drag.handle`, `query.handle` | `foundation.grip`, composed by the three |
| the panel frame | composed by Flow, Event Calendar, Gantt; spelled by Data Grid and the pivot's table | composed by all five |
| a card's floating copy | `drag.overlay` composed `foundation.overlay`; `tile.dragPreview` spelled it | both compose it |
| the drop box | `ring` 2px over `ring/15`, except Tree's and Query Builder's `inside` box (no fill) | `ring/15` everywhere |
| a selection box | Event Calendar `ring/15`, Flow `ring/10` | `ring/15` |
| a floating copy's lift | DnD `scale-102`; Grid Layout's and Pivot Table's previews none | `scale-102` on all three |
| what a held item leaves | DnD and Tree 50%, Event Calendar 60% | 50% |
| the drop line | under the pointer, except Gantt's | `pointer-events-none` on all four |
| the first tree level | three steps in (Tree's root `p-1` + its row's two, Pivot's `px-3`); Gantt two | three |
| today in a time axis | Event Calendar `contrast`; Gantt `contrast` + `font-semibold` | `contrast` at the header's weight |
| grab hand at rest | every dragging family but Flow | Flow's nodes and groups too |

The differences that remain, each with its reason, are in architecture §2, "One design
across Special": a held item's scale where its size is geometry (a Flow node, an event, a
bar), what the dash means in each package, the drop box's radius following what it
frames, DnD's outline on the app's element, Gantt's drop line stacking, Pivot Table's
toggle being a button, the default cursor on events and bars, axis labels versus column
titles, a narrow scale cell's padding, and the faint rectangle around Flow's selected
nodes.

## The guard

`packages/registry/tests/special.test.ts`:

- every special item (the list of eleven, and a check that the registry ships no other
  `registry:ui` item over an ecosystem package): one `registry:ui` item named after its
  library (S1); the React adapter as its only `@fragiola/*` dependency, at the range
  `packages/registry/package.json` builds against (S2); that exact version in
  `pnpm-workspace.yaml`'s release-age exclusions (S8); one export, the namespace, over
  the package's aliased namespace (S3); one family file, no `variants`, no `!important`
  (S4, S5); `Template` with `Simple` only (S6); the docs page with its
  `InstallCommand`, the overview row, the sidebar entry, the `-parts` and `-matrix`
  scenarios (S7);
- the shared ideas: the grip and the panel frame composed and spelled nowhere else in a
  special family; the drop box, the drop line, the selection box, the lift, the left-behind
  dim, the floating copy, the grab cursors, the refused palette, the grid's header, cells,
  indentation and focus pinned by value on every member that expresses them.

It found one S7 gap: Dockable had no matrix scenario. `scenarios/special/dockable-matrix.tsx`
now shows its layout under surface palettes on the root and an outer element, RTL, both
densities, radius, text, motion and the `ide` handle.

## The two checks from the earlier Epics

- **Flow (#211)**: its features add parts only for the minimap and the resizer; selection,
  connection, reconnection, sub-flows, drag and the keyboard are states of the core parts.
  Each is styled from the package's documented attributes (`concepts/state-attributes`):
  `data-selected` (node, group, edge path, edge label, minimap node), `data-selecting` and
  the selection box, `data-dragging` (root, node, group, nodes selection),
  `data-connecting`, `data-connectable`, `data-valid` / `data-invalid` (port, connection
  line, the refused palette), `data-reconnecting` (edge path, reconnect anchor), the
  group member for sub-flows, the focus ring on nodes, groups, ports, edges and the nodes
  selection for the keyboard. One thing was missing against the other families: the grab
  hand on a node at rest. The Root now adds `data-draggable` when its features include
  `drag()` (Query Builder's attribute), and a node or a group shows `cursor-grab` while the
  flow is interactive. A `model` of the app's carries its features out of the Root's
  sight; the app gives the attribute then (written on the Root).
- **Gantt (#219)**: the critical path did not show in `gantt-parts` because of the
  scenario's data, not the layer. `criticalPath()` measures slack against the project's
  last end, and the collapsed "Later" phase held a task ending after the release, so that
  hidden task alone was critical. The task now ends inside the release's window, and the
  chain from Research to the release is drawn in danger. The layer and the package were
  right.

## Decisions

- **Rows on the ten columns** rather than one wider row (the Epic's assumption): three
  rows, the first unchanged.
- **Owner of each shared value**: `foundation` for the grip (three families) and the
  existing `panel`, `overlay` and `focusInset`; the ideas a family reads from its own
  package's attributes cannot be composed (a member cannot take a variant prefix), so
  their values are pinned by `tests/special.test.ts` instead of moving.
- **Which side moved**: the value most families used, or the one the visual language
  already names (the `ring/15` wash, `opacity-50`, `scale-102`, a cell's three steps).
- **Public APIs unchanged.** Every change is a class value, a new foundation member, or
  an attribute the Flow Root adds; no part, prop or export changed. The older specials'
  pinned ranges are untouched (out of scope).

## Verification

- `pnpm check`, `pnpm typecheck` (both bases), `pnpm test`, `pnpm build`.
- `pnpm registry:build`, `pnpm registry:smoke` on every base.
- `pnpm site:export --base /ui --out <dir>` (contract v1.9).
- `pnpm --filter examples-react check:create` and `check:embeds` on both bases
  (`FRAGIOLA_BASE=base`).
- The band and the changed scenarios looked at in light, dark, RTL and the largest
  density and type scale.
