# Port Report — Epic #207: Pivot Table, the Eighth Special Component

## Summary

Two issues, one Epic: Pivot Table (`@fragiola/pivot-table-react`, published at 0.1.0)
arrives in the registry as the eighth **styled layer over a published package**, under
the special component rules S1–S8. None of them had to change.

1. **Issue #205**: the `pivot` family, the styled parts (the package's `Root`, `Areas`,
   `Area`, `Field`, `Value`, `Table`, `Head`, `Row`, `Corner`, `HeaderCell`, `Body` and
   `Cell`, its `Cols` and `Rows` as they are, the `/drag-and-drop` entry's
   `DropIndicator` and `DragPreview`), the layout pieces the package leaves to the app
   (`Frame`, `Zone`, `AreaLabel`, `AreaEmpty`, `FieldLabel`, `HeaderLabel`), the controls
   — `Toggle`, `FieldFilter` and `ValueMenu` — composed from registry items over the
   package's part hooks, the `pivot-table` item pinned to `^0.1.0` on every base, the
   release-age exclusion for the package and its core at 0.1.0, and
   `tests/pivot.test.ts`.
2. **Issue #206**: `PivotTable.Template.Simple`, five public examples (`pivot-table`,
   `pivot-table-subtotals`, `pivot-table-filters`, `pivot-table-large`,
   `pivot-table-export`) each driven by `check:embeds`, three scenarios
   (`pivot-table-template-simple`, `pivot-table-parts`, `pivot-table-matrix`), the docs
   page, the Special overview row and sidebar entry, the architecture update and this
   report.

## Baseline vs result

The baseline is the package itself: it ships headless parts and part hooks, no CSS, no
controls and no words — the field list's controls, a group's toggle, every label and every
number format are the app's.

| | the package | Fragiola |
|---|---|---|
| Styled layer | none: `data-*` state on every part | 1 family: `pivot.ts`, 30 `tv()` |
| Controls | hooks only (`useGroupToggle`, `useFieldFilter`, `useValueControls`) | Clickable, Popover, Field + Input, Checkbox, Select from the registry |
| Layout | the app's | Frame, Zone, AreaLabel, AreaEmpty, FieldLabel, HeaderLabel |
| Indentation | the app's (`key.length`) | `--pivot-depth` from the styled HeaderCell, four steps a depth |
| Shape tokens | — | 0: the spacing scale, `rounded-lg`/`rounded-md`, the six roles, the axes |
| Words and formats | none | English defaults (areas, aggregators, totals, "(blank)", the controls' names), numbers by the aggregator's kind |

## Reuse (S4)

| Value | Shared with | Note |
|---|---|---|
| `px-3`, `border-b border-palette-line`, `font-medium text-palette-contrast`, `text-sm` | `sheet.headerCell`, `sheet.cell`, `sheet.row` | the cells; pinned by a test |
| `bg-palette-soft` head | `sheet.header`, `sheet.headerRow` | the column headers and the corner |
| `text-palette-accent/85` body | `sheet.cell` | a value cell |
| `rounded-lg border border-palette-line bg-palette-base`, a scroll container | `sheet.root` | the Frame; pinned by a test |
| `foundation.hoverRow`, `bg-palette-base` row | `sheet.row` | a row |
| nine and ten spacing steps | the grid's row and header heights | the cells' `h-9`, the column headers' `h-10` |
| `foundation.focusInset` | grid cells, menu items | a header cell, a cell |
| four steps a level | `tree.row`'s indent | a compact row header |
| the chevron's turn and RTL mirror | `tree.toggle` | `Toggle`; pinned by a test |
| `chip.item` | the chips of Combobox, Tags Input, Tag Group | a field, a value, the drag preview; pinned by a test |
| `opacity-50` while dragged | `drag.placeholder` | a field |
| 2px dashed `ring` outline inset, over `ring/15` | `drag.droppable`, `query.rules` | an area a drop lands in; pinned by a test |
| a dashed `line` box | `query.empty`, `drag.sortableGroup` | an area |
| 2px `ring` line | `tree.dropIndicator`, `query.dropIndicator` | the drop indicator |
| `border-2 border-palette-ring bg-palette-ring/15` | `dock.dropIndicator` | the drop indicator where it covers the unused area; pinned by a test |
| `foundation.checked` | Checkbox, Radio, Switch | a filtered field's funnel |

**Not shared, and why:**

- **Data Grid's row rule on the row.** A pivot's rules are drawn on each cell over
  separate borders: with `virtualization()` the head and the row headers are sticky, and a
  sticky cell in a collapsed-border table loses its rules.
- **Data Grid's engine heights.** The data grid's styled Root measures the spacing scale to
  tell its engine the row heights; the pivot's package measures each line it virtualizes,
  so the heights are plain `h-9` / `h-10` on the cells.
- **Totals.** A data grid has none; a pivot's are bold on `soft` (a grand total) or medium
  at `contrast` (a subtotal and a group's own line), the Epic's design intent.

## The `pivot` family

| member | part | reads |
|---|---|---|
| `root` | `Root` | `data-dragging` |
| `areas`, `zone`, `areaLabel`, `areaEmpty` | `Areas`, `Zone`, `AreaLabel`, `AreaEmpty` | the root's container width |
| `area` | `Area` | `data-drop-target` |
| `field` | `Field` | `data-dragging`, `[tabindex]` (only with `dragAndDrop()`) |
| `fieldLabel`, `value`, `dragPreview` | `FieldLabel`, `Value`, `DragPreview` | |
| `dropIndicator` | `DropIndicator` | `data-orientation` (vertical, horizontal, none) |
| `frame`, `table`, `head`, `row`, `corner` | `Frame`, `Table`, `Head`, `Row`, `Corner` | a row's `data-total` |
| `headerCell`, `headerLabel` | `HeaderCell`, `HeaderLabel` | `data-axis`, `data-total`, `data-missing`, `--pivot-depth` |
| `cell` | `Cell` | `data-subtotal`, `data-total` |
| `toggle`, `toggleSpace` | `Toggle` | `data-expanded` |
| `filterTrigger`, `filterContent`, `filterValues`, `filterValue`, `count` | `FieldFilter` | `data-checked` (the layer's, from `useFieldFilter`) |
| `valueTrigger`, `valueContent`, `valuePicker`, `valueRemove` | `ValueMenu` | |

Zero variants, no palette, logical inline axis, the state attributes, the stacking of the
sticky parts and the shared values: `tests/pivot.test.ts` pins it.

## Decisions

- **Item `pivot-table`, namespace `PivotTable`, family `pivot`** (the Epic's). The
  package's namespace is aliased `PivotTable as PivotTablePrimitive`; none of its model API
  is re-exported. `Cols` and `Rows` render no element, so they are the package's own under
  the same names.
- **The virtualization entry has no styled twin.** It exports the feature and a hook; its
  window is rendered by `Rows` and `Row`, already styled, and its sticky parts are stacked
  by the family. The large example composes it with a `Frame` as the scroll element.
- **The controls compose the registry.** Every control imports a registry item; no raw
  `input`, `select` or `button` is drawn, and `data-slot` is set only on the elements the
  layer renders itself (`parts.tsx`, `layout.tsx`), never on a Clickable it composes (the
  lesson of #201).
- **Labels travel by a `fields` prop** (see Package limits). The template takes the field
  configs with an optional `label`, `ValueMenu` its `fields`, `FieldFilter` and `Toggle`
  a `label`.
- **The template's props**: `records`, `fields`, `defaultConfig`, `onConfigChange`,
  `aria-label` (the table's name, taken from the Root so the table gets it) and
  `className`: six of seven. Everything else is the Root's, forwarded — a controlled
  `config`, `aggregators`, `features`, `onAnnounce`, `pivotTableRef`, a `model`.
- **Drag by default.** A pivot's field list exists to be rearranged, so the template uses
  `dragAndDrop()` when the app gives no `features` (`[]` keeps the fields still). The drop
  indicators and the drag preview are always rendered: without the feature the package
  renders them as nothing.
- **No attribute of the layer's.** A field is a tab stop only with `dragAndDrop()`, so
  its grab cursor reads `[tabindex]` — unlike Query Builder, the Root adds no
  `data-draggable`.
- **The head stacks over the row headers.** With `virtualization()` the package makes the
  `thead` sticky, a stacking context of its own, so the head (not its cells) carries the
  z-index over the sticky row headers; the corner stacks over the column headers inside
  it. Found on the large example, fixed before the first commit of the family.
- **Words.** The template's English defaults live in `labels.ts`: the areas, the
  aggregators, "Total", "<key> total", "(blank)", "None"; the table's "Pivot table" is
  built from two words (the compile guard reads a string literal of class-like words as a
  class list, the lesson of #204).
- **No announcements in the template.** As Query Builder's, it forwards `onAnnounce` and
  says nothing; the words of a live region are the app's.
- **Examples and scenarios.** Examples: the template's sales pivot, subtotals and
  collapsing with a toolbar through the forwarded ref, filters, a large data set
  virtualized from the parts, the TSV export beside the template. Scenarios: the template
  in five shapes, the parts by hand in another arrangement, and the matrix under palette
  swaps, the densities, RTL and every design axis.

## Package limits

- **No labels in the model.** The package keeps no field label and writes no word, so the
  controls and the template take the `fields` with their labels as a prop (as Query
  Builder's).
- **No indentation.** A compact row header's depth is in its state (`key.length`), not in
  an attribute or a variable, so the styled HeaderCell sets `--pivot-depth` from it.
- **The scroll element is a function.** `virtualization({ scrollElement })` is read once,
  as a function; the layer's `Frame` takes a ref and the app wires the two
  (`scrollElement: () => frame.current`).
- **Pixels against the density axis — the sixth package.** `estimateRowSize`,
  `estimateColSize`, `overscan` and the drag threshold are pixels; the lines are measured,
  so only the first frame of a virtual window can be off under another density.
- **The drop marks are placed from the drag's start.** The drop indicator and the drag
  preview are positioned by the package from rects measured when the drag starts; the
  family gives them their look only.

## Verification

- `pnpm check`, `pnpm typecheck` (both bases), `pnpm test` (the compile guard covers
  `pivot.ts`; `pivot.test.ts` pins the family, the parts and the template), `pnpm build`.
- `pnpm registry:build`: `dist/r/pivot-table.json` and `dist/r/base/pivot-table.json`
  depend on exactly `@fragiola/pivot-table-react@^0.1.0`; `pnpm registry:smoke` passes.
- `pnpm site:export --base /ui`: valid against contract v1.9; `check:embeds`: the five
  Pivot Table examples pass in the frame on both bases.
- Playwright on the examples and scenarios: light and dark, palette swaps, RTL, a keyboard
  and a pointer drag between areas, a filter, a value's menu, a collapsed group, a missing
  key, the tabular layout and a virtual window scrolled both ways.

## Follow-ups

- **In `../pivot-table`**: a compact row header's depth as an attribute or a variable
  would let the layer drop `--pivot-depth`; field labels in the model would let the
  controls drop the `fields` prop.
- **A pixel option against a density** (see Package limits): an ecosystem-wide answer is a
  proposal for the guidelines.
- **The Create page's special band** gets its Pivot Table panel in the final Epic of this
  series.
