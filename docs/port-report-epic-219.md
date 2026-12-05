# Port Report — Epic #219: Gantt, the Eleventh Special Component

## Summary

Three issues, one Epic: Gantt (`@fragiola/gantt-react`, published at 0.1.0) arrives in the
registry as the eleventh **styled layer over a published package**, under the special
component rules S1–S8. None of them had to change.

1. **Issue #216**: the `timeline` family, the styled core parts (the package's 13 parts:
   `Root`, `Scale`, `ScaleRow`, `ScaleCell`, `Rows`, `Row`, `Cell`, `Toggle`,
   `TimelineCell`, `Bar`, `Progress`, `Links`, `Link`), the layer's pieces (`ListHeader`,
   `ListSpacer`, `TaskName`), the `gantt` item pinned to `^0.1.0` on every base, the
   release-age exclusion for the package and its core at 0.1.0, and
   `tests/timeline.test.ts`.
2. **Issue #217**: the feature pieces — `/drag`'s `ResizeHandle`, `ProgressHandle` and
   `DragPreview`, `/linking`'s `LinkHandle` and `LinkPreview`, `/baselines`' `Baseline` and
   `/reorder`'s `DropIndicator`, each in `ui/gantt/features/` importing only its own entry —
   plus `ZoomControl` for `/zoom`, and the members for every feature state. Selection,
   working time, scheduling and the critical path add no part: their states are the core
   parts' attributes.
3. **Issue #218**: `Gantt.Template.Simple`, ten public examples (`gantt`,
   `gantt-project-plan`, `gantt-drag`, `gantt-linking`, `gantt-zoom`, `gantt-working-time`,
   `gantt-critical-path`, `gantt-baselines`, `gantt-reorder`, `gantt-large`) each driven by
   `check:embeds`, three scenarios (`gantt-template-simple`, `gantt-parts`, `gantt-matrix`),
   the docs page, the Special overview row and sidebar entry, the architecture update and
   this report.

## Baseline vs result

| | the package | Fragiola |
|---|---|---|
| Styled layer | none: `data-gantt-part` and `data-*` state on every element | 1 family: `timeline.ts`, 27 `tv()` |
| The list's header | the app's markup through `ScaleRow`'s `render` | `ListHeader` per column (sticky, after the columns before it), `ListSpacer` in the lower rows |
| Pieces of the app's | — | `ListHeader`, `ListSpacer`, `TaskName`, `ZoomControl` |
| Features | entries, four of them with parts | one file per entry with parts, each importing only it |
| Row height | the model's `settings.rowHeight`, in pixels (36) | kept on nine spacing steps by the Root, so density reaches it |
| The list's widths | the app's CSS | `--gantt-name` and `--gantt-column`, from the spacing scale |
| Links' arrow | the app's `<defs>` | a marker per layer, filled with each link's stroke (`context-stroke`) |
| Shape tokens | — | 0: the spacing scale, `rounded-md`/`rounded-sm`, the six roles, the axes |
| Words | none | English defaults: "Task" (the template's header), "Zoom", "Zoom out", "Zoom in" |

## Reuse (S4)

| Value | Shared with | Note |
|---|---|---|
| `foundation.panel` | `sheet` (Data Grid's frame) | the chart; pinned by a test |
| `sheet.row` (`base`, a `line` rule, `hoverRow`, `selected`) | `sheet` | a task's row |
| the cell's `px-3` and secondary text, `bg-inherit` sticky cells | `sheet.cell`, a pinned column | the list's cells |
| the header's `soft`, its rule and weight | `sheet.header`, `sheet.headerCell` | the scale |
| `tree.toggle` (four steps, a quarter turn, mirrored), four steps per level | `tree` | the toggle and the name's indentation |
| `foundation.focusInset` | `sheet`, `menu`, `schedule` | a focused cell |
| the Badge's soft (`soft` behind `accent`, `rounded-md`, `text-xs font-medium`) | `chip`, `schedule`'s events | a bar |
| `shadow-lg` while held | `tile.item` | a dragged bar |
| a dashed `ring` box over a `ring/15` fill | `tile.placeholder` | the drag preview |
| `stroke-palette-line stroke-2`, `ring` when selected | `graph.edgePath` | a link |
| the dashed `ring` stroke | `graph.connectionLine` | the link being drawn |
| the 2px `ring` line, the box around a summary | `tree.dropIndicator`, `dock.dropIndicator` | the reorder's drop indicator |
| the probe ten steps square | `sheet.probe` | the Root measures the spacing scale with it |
| Clickable (outline), Button Group | the registry items | the zoom's buttons |

**Not shared, and why:**

- **A solid `accent` bar with a `contrast` progress** (the Epic's design intent). In the
  palette contract `contrast` is the content on `base`: white on a chromatic palette, so a
  progress would vanish on a blue bar; and a neutral palette's `accent` and `contrast` are
  both near-black, so it would vanish there too. The bar is the Badge's soft chip with its
  progress in `accent`, which reads on every palette and both themes; a summary is the
  darker, thinner `accent` bar the intent asked for.
- **The `handle` family for the handles.** Its mark lines up with a separator's
  `data-orientation`; a bar's handles carry only `data-edge` or `data-end`. A resize handle
  shows a short `base` grip on an `accent` hairline while its bar is hovered, the progress
  handle and the link handles are knobs (`foundation.knob`) on a `ring` edge.
- **Non-working time as stripes across the timeline.** Only the scale's cells carry
  `data-non-working` (see the limits), so the stripes are the scale's: `line` hairlines
  over its `soft`.

## Package limits

Recorded as the package's, never patched from here (`../gantt` is untouched):

- **A link's path is memoised on its two bars, not on the row height.** After a
  `settings.set` of `rowHeight`, `link-path-by` returns the old path until one of its tasks
  changes. The styled Root therefore sets the row height before its children's first render
  (its first layout effect), so the links are drawn at the density's height; a density
  changed on a mounted chart (the playground's toolbar) moves the rows and the bars, and
  each link follows when one of its tasks changes.
- **The row height is document state in pixels.** There is no view option for it: the Root
  writes it with `settings.set` (a commit, seen by the app's listeners and undo), and only
  while the document leaves it to the chart — a `rowHeight` the document sets stays.
- **A press on the Progress is not the bar's.** The engine takes a press on the closest
  `data-gantt-part`; a press on the progress would neither move the bar nor set the
  progress. The family makes the progress transparent to the pointer (`pointer-events-none`)
  and its ProgressHandle takes it back.
- **Non-working time is marked on scale cells only.** The timeline cells carry no per-day
  mark, so the rows under a weekend are not striped.
- **The zoom adds no part and no attribute for its bounds.** ZoomControl reads the level and
  the cell width (`zoom-level`, `zoom-levels`) to turn its buttons off at either end.

## Decisions

- **Item `gantt`, namespace `Gantt`, family `timeline`**, as the Epic set.
- **Files**: the core parts in `ui/gantt/parts.tsx`, the layer's pieces in `layout.tsx`, the
  feature parts in `features/` (one per entry with parts, plus `zoom.tsx`), the template in
  `templates/`. `/drag`'s file is `features/bar-drag.tsx`: the CLI rewrites an import to the
  installed file of the same name, so a `drag.tsx` turned Drag and Drop's
  `@/components/families/drag` into the gantt file (caught by `registry:smoke`).
- **The bar** is the Badge's soft chip with an `accent` progress, not the Epic's solid
  `accent` bar with a `contrast` progress (see "Not shared").
- **The row height** is kept by the Root on nine steps (Data Grid's row), measured from
  Data Grid's probe; the cell width stays the document's (it is the time scale, and the
  zoom's state).
- **The list's widths** are component variables set from the spacing scale on the root
  (`--gantt-name`, 56 steps; `--gantt-column`, 24 steps), with the Root's `columns` as
  `--gantt-columns` for the ListSpacer; a Cell after the name sets its sticky offset from
  them. No new token: they are the layer's own variables, as Event Calendar's
  `--calendar-*`.
- **Template.Simple's three props** (`listLabel`, `taskName`, `onDocumentChange`): the
  features are fixed (selection, drag, linking; `model`, `features` and `columns` are not
  forwarded), no appearance props, the rest forwarded to the Root.
- **ZoomControl takes the model** rather than reading the Root's context, so it sits outside
  the chart's scroll container (a toolbar), and imports nothing from the zoom entry: it runs
  the commands the feature adds to the model.
- **Rows are `select-none`**: a press on a row starts a gesture, never a text range.
- **A default height** (`h-96`) on the root, so a plan shows before the app sizes it.

## Verification

- `pnpm check`, `pnpm typecheck` (both bases), `pnpm test` and `pnpm build`.
- `pnpm registry:build` and `pnpm registry:smoke`: `gantt.json` and `base/gantt.json`
  depend on exactly `@fragiola/gantt-react@^0.1.0`; the scaffolds install it on both bases.
- Every `timeline` class compiled against the registry's stylesheet (the compile guard).
- `pnpm --filter examples-react check:embeds` on both bases, each Gantt example used in the
  frame (a bar dragged, a task selected, a keyboard drag, a link drawn, the zoom to both
  ends, the non-working days, the critical path, the baselines, a row moved, the window of
  5,000 rows), with screenshots in both themes; the scenarios looked at in both themes,
  under the palette swaps, every density, RTL and the design axes.
- `pnpm site:export --base /ui --out <dir>`.

## Follow-ups

- The Create page's special band (Epic #222).
- In the package: a link path that follows the row height, a press on the progress that
  moves its bar, and a non-working mark the timeline can read.
