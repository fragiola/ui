# Port Report — Epic #204: Query Builder, the Seventh Special Component

## Summary

Two issues, one Epic: Query Builder (`@fragiola/query-builder-react`, published at 0.1.0)
arrives in the registry as the seventh **styled layer over a published package**, under
the special component rules S1–S8. None of them had to change.

1. **Issue #202**: the `query` family, the styled parts (the package's `Root`, `Group`,
   `Rules`, `Rule`, `Combinator`, `Not`, `Handle` and `Empty`, the `/drag-and-drop`
   entry's `DropIndicator`, and the layer's `Header` and `Actions`), the controls the
   package leaves to the app — `FieldSelect`, `OperatorSelect`, `ValueSourceSelect`,
   `CombinatorControl`, `Value` (one piece per editor) and `AddRule`, `AddGroup`, `Clone`,
   `Remove` — composed from registry items over the package's part hooks, the
   `query-builder` item pinned to `^0.1.0` on every base, the release-age exclusion for
   the package and its core at 0.1.0, and `tests/query.test.ts`.
2. **Issue #203**: `QueryBuilder.Template.Simple`, five public examples (`query-builder`,
   `query-builder-nested`, `query-builder-validation`, `query-builder-drag`,
   `query-builder-sql`) each driven by `check:embeds`, three scenarios
   (`query-builder-template-simple`, `query-builder-parts`, `query-builder-matrix`), the
   docs page, the Special overview row and sidebar entry, the architecture update and this
   report.

## Baseline vs result

The baseline is the package itself: it ships headless parts and part hooks, no CSS and
no controls — the field, operator, value-source and value editors and the actions are
the app's to draw.

| | the package | Fragiola |
|---|---|---|
| Styled layer | none: `data-*` state on every part | 1 family: `query.ts`, 20 `tv()` |
| Controls | hooks only (`useRuleField`, `useRuleOperator`, `useRuleValueSource`, `useRuleValue`, `useGroupCombinator`) | Select, Field + Input, Tags Input, Combobox, Switch, SegmentedControl, Clickable from the registry |
| Value editors | the hook's `editor` and `arity` | one piece per editor: text, number, date (one or two bounds), list, select, multiselect, checkbox, none |
| Shape tokens | — | 0: the spacing scale, `rounded-lg`/`rounded-md`, the six roles, the axes |
| Invalid node | `data-invalid` | `palette-danger` by inheritance: red strokes and text, never a red block |
| Words | none | English defaults (operators, actions, the empty state), each part's text replaceable |

## Reuse (S4)

| Value | Shared with | Note |
|---|---|---|
| `line` border, `rounded-lg`, no fill | `foundation.panel`'s edge | a group; pinned by a test |
| `ps-4` per level | `tree.row`'s indent step | a group's children |
| `size-6`, `rounded-md`, secondary text, `soft` while held, `opacity-50` disabled | `tile.dragHandle`, `drag.handle` | the handle; pinned by a test |
| `opacity-50` while dragged | `drag.placeholder` | the dragged node |
| 2px dashed `ring` outline inset, over `ring/15` | `drag.droppable` | the list a drop lands in; pinned by a test |
| 2px `ring` line, a `ring` box into a node | `tree.dropIndicator` | the drop indicator |
| `foundation.current` | every pressed toggle | NOT pressed |
| `foundation.disabled` | every control | the combinator, NOT, the selects, the chips |
| `palette-danger` from `[data-invalid]` | the field's invalid state (global.css) | an invalid rule |

**Not shared, and why:**

- **A card per group.** A tree of filled cards nests fills and turns an invalid group
  into a red block; a group is a bordered block with no fill, so the controls' own boxes
  carry the form.
- **The package's `Combinator` as the template's.** It is one cycle button (and/or/…), as
  the package designs it; the template shows every combinator at once with a
  SegmentedControl (`CombinatorControl`). The cycle button stays a part, styled as an
  outline `Clickable`.

## The `query` family

| member | part | reads |
|---|---|---|
| `root` | `Root` | `data-dragging`, the layer's `data-draggable` |
| `group` | `Group` | `data-dragging`, `data-muted` (outermost only); `data-invalid` by the global palette |
| `header`, `actions` | `Header`, `Actions` | |
| `rules` | `Rules` | `data-empty`, `data-drop-target` |
| `item` | a child of `Rules` | |
| `rule` | `Rule` | `data-dragging`, `data-muted` (outermost only); `data-invalid` by the global palette |
| `handle` | `Handle` | `data-dragging`, `data-disabled`, hover, the root's `data-draggable` |
| `combinator`, `combinatorControl` | `Combinator`, `CombinatorControl` | disabled |
| `not` | `Not` | `aria-pressed`, disabled |
| `empty` | `Empty` | |
| `dropIndicator` | `DropIndicator` | `data-position` (before, after, inside), `data-copy` |
| `select`, `value`, `valueSelect`, `between`, `betweenText`, `chips`, `toggle` | the controls | disabled |

Zero variants, no palette, no fill on a group or a rule, logical inline axis, the state
attributes and the shared values: `tests/query.test.ts` pins it.

## Decisions

- **Item `query-builder`, namespace `QueryBuilder`, family `query`** (the Epic's). The
  package's namespace is aliased `QueryBuilder as QueryBuilderPrimitive`; none of its
  model API is re-exported.
- **The controls compose the registry.** Every control imports a registry item; no raw
  `input`, `select` or `button` is drawn, and `data-slot` is set only in `parts.tsx` (the
  lesson of #201: a slot passed through a wrapped element replaces the element's own).
- **Labels travel by a `fields` prop** (see Package limits). `FieldSelect`, `Value` and
  the template take the field configs; the label is `label`, else the name.
- **The template's props**: `fields`, `defaultQuery`, `onQueryChange` and `className`,
  four of seven. A `model` of the app's own (operators, validators, `maxLevels`) is
  forwarded to the Root, as `features`, `onAnnounce` and `aria-label` are. A controlled
  `query` prop was discarded: the model owns the document, and `onQueryChange` hands it
  over after every commit.
- **Drag only when asked.** The template draws drop indicators only when the forwarded
  `features` include `dragAndDrop()`; the Root marks `data-draggable` then, so the handle
  shows the grab cursor only where it drags.
- **Header and Actions are layout parts.** The template may have no style of its own; a
  group's header row and the actions' end alignment needed a member each.
- **Names.** The root group is named by `aria-label` ("Query" unless given), a nested
  group "Group"; a rule's handle is "Rule: <field>", its actions "Duplicate rule" and
  "Remove rule"; `AddRule` and `AddGroup` are "Add rule" and "Add group" unless given
  children. A nested group's Duplicate and Remove keep their default names, read inside
  the named group ("Duplicate group" would also read as a Tailwind class list to the
  compile guard).
- **Uppercase combinators.** The segmented control's buttons do not inherit
  `text-transform`, so `combinatorControl` sets it on its children (`*:uppercase`).
- **Examples and scenarios.** Examples: the template with every kind of value; nested
  groups three deep with NOT under `maxLevels`; validation as data; a builder composed
  from the parts that drags and announces in its own words; the parameterized SQL beside
  the builder. Scenarios: the template with a rule for every editor and an empty builder,
  every part and state by hand, and the matrix under palette swaps, the densities, RTL and
  every design axis.

## Package limits

- **No read of the field configs.** The model takes `fields` but exposes neither them nor
  their labels, so the controls and the template take the same `fields` as a prop to name
  a field, its select options and a field-to-field value.
- **The Combinator is a cycle button only.** A control showing every combinator is the
  layer's (`CombinatorControl`, over `useGroupCombinator`).
- **No element says the builder drags.** The package marks the dragging root and node but
  not a draggable one, so the layer's Root adds `data-draggable` from its features.
- **Pixels against the density axis — the fifth package.** `dragAndDrop({ threshold })`
  is in pixels, as DnD's step and distance, Tree's indentation, Grid Layout's geometry and
  Data Grid's widths.

## Verification

- `pnpm check`, `pnpm typecheck` (both bases), `pnpm test` (the compile guard covers
  `query.ts`; `query.test.ts` pins the family, the parts and the template), `pnpm build`.
- `pnpm registry:build`: `dist/r/query-builder.json` and `dist/r/base/query-builder.json`
  depend on exactly `@fragiola/query-builder-react@^0.1.0`; `pnpm registry:smoke` passes.
- `pnpm site:export --base /ui`: valid against contract v1.9; `check:embeds`: the five
  Query Builder examples pass in the frame on both bases.
- Playwright on the scenarios: light and dark, palette swaps, the densities, RTL, a
  disabled group, a muted rule, an invalid rule, the empty state and every editor.

## Follow-ups

- **In `../query-builder`**: a read of the field configs (`model.get("fields")` or
  similar) would let the controls drop the `fields` prop; a `data-draggable` on the root
  when `dragAndDrop()` is installed would let the layer drop its own.
- **A pixel option against a density** (see Package limits): an ecosystem-wide answer is a
  proposal for the guidelines.
