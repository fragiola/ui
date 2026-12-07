# Fragiola UI — Architecture

## Where this comes from

The architecture was validated in a proof of concept before this project existed:
**[fragiola/validation](https://github.com/maurodesouza/fragiola-validation)**. That
spike ported a subset of components specifically to find where the contract would
break, and porting here began once it held.

It held on roughly **a tenth of the component surface**. When a rule below looks
arbitrary, the POC is where its reasoning was paid for — and §6 lists what it never
touched.

---

## The problem

shadcn/ui is the baseline, and three things about it don't scale. Each was measured
in the POC.

**1. Theming is rigid.** 41 fixed global tokens. Swapping a theme means redefining
~20 of them at once — background, foreground, card, popover, border, primary. There
is no way to tint one area's accent while keeping its surface neutral, and no way to
scope a color to a subtree.

**2. Styles are duplicated.** 422 `cn-*` classes, where components sharing a visual
skeleton have the CSS pasted rather than shared. Six `*-item` classes ~85% identical;
`destructive` appears **132 times**. The copies drift: one sibling was missing its
close animation, another had a padding nobody chose.

**3. Components are duplicated.** Not just `dropdown-menu` vs `context-menu` (~250
identical wrapper lines). Three different ways to write an input, with two different
input components. A `Button` re-wrapped per context. `title` and `description`
redeclared in dialog, drawer, sheet, card and alert — 17 distinct classes for the
same two ideas.

The three fixes below map one to one.

---

## 1. Color: composable palettes

A **palette** is a set of six roles applied by class. Components read roles, never
colors.

| role | what it is |
|---|---|
| `base` | the color of this palette — background or fill |
| `soft` | subtle background — alert, badge, hover, selected, a field's addon |
| `line` | stroke |
| `contrast` | content on `base` |
| `accent` | content on a foreign background or on `soft` |
| `ring` | interaction highlight — focus, active |

The class **declares** the six custom properties and paints nothing; components paint
explicitly with `bg-palette-base`, `text-palette-contrast`, and so on.

**Why this scales where 41 tokens don't:** a palette is scoped by class, so any
subtree can carry its own. `palette-danger` on a button tints that button;
`palette-raised` on a card changes the whole card's surface. Adding a color is a new
palette, not a new token everywhere — `destructive` went from 132 occurrences to 10.

### The rules that keep it closed

**The number of palettes is free; the number of roles is not.** If something doesn't
fit, create another palette. Two background levels on a surface are two palettes, not
a seventh role.

**A token that is always derived and never overridden is a derivation, not a role.**
Hover on a painted background is computed from `base` in `@theme`, with an escape
hatch. Apply this test before accepting any new role.

**Every palette declares all six.** Custom properties inherit, so a palette that
omits a role picks it up from whatever ancestor declared it — silently, across
unrelated scopes. "Optional token" does not exist here.

**Never mix palettes.** A palette that borrows neutrals from one place and color from
another exists only to fit one case, and the next case will ask for another
exception. The tell: a role with no coherent source.

### The neutral surfaces

`surface` is the floor and `raised` a card, a popup or a dialog a step above it. A
frame around a page of cards (the Create page) is `raised`, and the cards and the
ground under them share `surface`: the cards stand apart by their line and shadow.
A third neutral for that ground (`palette-canvas`, Epic #127) was tried and removed
(Epic #133): between two neighbours this close it read as a muddy step, not a tone.
Both are achromatic: their chart series step lightness, not hue (`global.css`).

### Surface-ring palettes

"The number of palettes is free; the number of roles is not" extends sideways as
well as upwards. A **surface-ring** palette (`surface-blue`, `surface-purple`,
`surface-green`, `surface-orange`, `surface-rose`) is a neutral surface
byte-identical to `surface` in five of six roles — the only difference is
`--palette-ring`, which is a literal chromatic value taken from the
corresponding chromatic palette's `base`. It exists so a field's frame can
stay neutral (a field is a surface, not a coloured element — Rule 3) while its
focus ring states the theme's colour. The surface-ring tier is a direct
application of the rule: the need is real (theme a field's focus), the answer
is a new palette, not a seventh role.

### The documentation site is an instance of the contract

The docs site (built on Fumadocs) maps every Fumadocs chrome token (`--color-fd-*`)
onto a Fragiola role in `@theme inline`. The sidebar, header, search, code blocks
and page chrome are all painted through the six roles. This is not a detail — the
site being an instance of the contract is the cheapest ongoing test the project
has: an unpainted surface in the chrome is immediately visible.

### Where this reaches its limit

Chart series colors are **not** palettes. No role describes "the third series", and
status colors are reserved — reusing `danger` as series 4 breaks its meaning. They
live outside the contract, in their own ordered set, and their ordering is what
guarantees colorblind separation.

Charts are also the one place where color leaves CSS: canvas cannot resolve
`var(--palette-base)`, so values are read from the DOM and passed as strings.

---

## 2. Style families

Components sharing a visual skeleton share a **family** — one source of style,
consumed by all of them.

```
popup       the floating box       dropdown, context, menubar, select, combobox, popover, tooltip, hover card
menu        the option list        dropdown, context, menubar, select, combobox, sidebar
field       the input control      input, textarea, select trigger
layer       backdrop + panel       dialog, alert-dialog, drawer
disclosure  expand/collapse        accordion, collapsible
dock        the docking layout     dockable
split       the split view         splitter
tree        the tree view          tree
tile        the dashboard grid     grid-layout
sheet       the data grid          data-grid
drag        drag and drop          dnd
query       the query builder      query-builder
pivot       the pivot table        pivot-table
graph       the node editor        flow
schedule    the event calendar     event-calendar
timeline    the Gantt chart        gantt
calendar    the date grids         every calendar, and the pickers' popups
toast       the notification stack toast
color       the colour controls    color area, wheel, slider, swatch, swatch picker, color picker
chip        a value as a small tag combobox chips, tags input, tag group
file        dropping, listing files drop zone, file upload
```

Families are **orthogonal**, not a hierarchy: `select` is `field` + `popup` + `menu`.
A new component is a recombination.

The sidebar is the largest one so far: its items are `menu`'s navigation members
(`navItem`, `navSubItem`), the same row as a dropdown item but lit by hover and
`data-active` instead of focus. Everything else in it is `Clickable`, `Badge`, `Skeleton`,
`Separator`, `Field`, `Tooltip` and `Drawer`, and it adds no stylesheet and no token.

`handle` is the resize handle the split views share: `target`, the element a pointer
grabs (cursors, `z-10`, the rule as its `::after` — `ring` on hover, drag and focus,
widening into a 3px focus bar), `mark`, the decoration on a bar, neutral at rest and
`ring` on interaction, drawn by the `data-handle` axis (§4), and `edgeMark`, the same
mark on a card's edge, with a 40% floor at rest and kept under `ide`. Splitter's
separator and Dockable's splitter extend `target`; Splitter's grip and Dockable's
splitter mark are `mark`, Grid Layout's resize mark is `edgeMark`. What stays each
consumer's is geometry: Splitter's 1px rule, painted in `line` at rest, with a 13px hit
area; Dockable's 6px gap, whose rule stays transparent at rest because the bordered
tabsets already draw the edge (a 1px seam under `ide`), with a hit area of at least 9px
(a `::before` overlay that reaches 1.5px into each tabset by default, 4px under `ide`); Grid Layout's handles centred
on a card's border, which the card no longer clips. `tests/handle.test.ts` fails when a file other
than the family spells the mark.

`split` is the second family over a published package (Splitter, §5): group, panel,
separator, grip, and two members for a panel's content (`expanded`, `collapsed`). Unlike
`dock` it declares **no** palette: groups nest, and a default palette on each would be
redeclared by a nested group and swallow a swap on the outer one, so the parts paint from
the palette in scope. Its separator is `ui/separator.tsx`'s 1px `line` rule with an
invisible hit area from the spacing scale; its look is the `handle` family's, shared
with `dock.splitter` (`families/split.ts`).

`tree` is the third (Tree, §5): root, item, row, toggle, label, group, the drop
indicator and the live region, plus members for what the package leaves to the app — a
check box, a rename field, the loading / load-error / empty rows. Items nest, so like
`split` it declares no surface palette; its one palette is semantic (`loadError` is
`palette-danger`). Its row is `menu.navItem`'s (the Sidebar's menu button): the same
height, radius, gap, text, icon size, secondary text at rest and focus ring, pinned on
both sides by a test; its hover is `soft/50` because a tree selects many rows. It is the
first special item to **compose other registry items** inside the package's parts: the
check box is `Checkbox` (hidden from assistive technology, never focused, as the
package's contract asks) and rename is `Field.Row` + `Input` (rule 3: the frame is the
row). Neither changed. Its family file, `families/tree.ts`, is installed as `tree.tsx` in
React for the same reason as `field`: `ui/tree.tsx` shares its basename.

`tile` is the fourth (Grid Layout, §5): root, cells, item, drag handle, resize handle,
placeholder, drag source and drag preview, plus a card's header, title and content. It
is named `tile`, not `grid`, which would be ambiguous beside Data Grid's. Its items do not nest,
so it is the first package family since `dock` to **declare a surface palette on a
part**: an item is a card on `palette-raised` with `layer.panel`'s values (line, radius,
fill, text, `shadow-lg` while held), as a dialog is; the root, cells and placeholder
paint from the palette in scope, so a palette class on the root tints the dots, the
placeholder and the drop outline, and one on an item replaces `raised`. The placeholder
is `dock.dropIndicator`'s box, dashed, and a resize handle's mark is the `handle` family's
(Splitter's grip) with `split.separator`'s cursors. The engine places every item, cell and the placeholder
with an inline `transform`, so a held item lifts with the separate `scale` property and
no member sets geometry on them. A refused drop is `palette-danger`, which a variant
cannot switch (a palette is a plain class): `Root` and `DragPreview` add the `refused`
member from their state, the one place a special layer reads state in React for a look.

`sheet` is the fifth (Data Grid, §5): root, grid, header, header row, header cell, a
header cell's label and title, row, cell and empty, plus members for the seven common
features' pieces (sort indicator, column resizer, check boxes, header filter, cell
editor, pagination). It is named `sheet`, not `grid`, which would be ambiguous beside
Grid Layout's `tile`. Rows nest no rows, but a grid sits in any surface, so like `split`
and `tree` it declares **no** palette. It is the registry's static `Table` made
interactive, and shares its cell padding, its `line` row rule, its header type and fill
and its body text (pinned on both sides by a test); `Table` itself is unchanged. Its
selected row is `tree.row`'s (`soft`, `contrast` text), its resizer `split.separator`'s
rule, its "select all" the registry's Checkbox, mixed (`foundation.checked`, the indicator's dash), its loading cell `Skeleton`'s bar. A
pinned cell inherits its row's fill (`bg-inherit`), so every row fill is opaque — the
hover is `soft` mixed half into `base`, not `soft/50`. The engine places every row and
cell, and holds the pinned ones sticky: the family sets no geometry and no `overflow` on
them, only the pinned cells' stacking, which the package leaves to the app. Its pieces
**compose more registry items** than Tree's — `Checkbox`, `Field` + `Input`, `Select`,
`Pagination` — and each renders only when the grid's model has its feature installed.

`drag` is the sixth (DnD, §5, Epic #201): a drag source (`draggable`, `sortable`,
`swappable`, over one shared base), the `placeholder` a source shown by an overlay becomes,
the drag `handle`, a drop target (`droppable`), a sortable list's container
(`sortableGroup`), the `overlay`, a `list` and an `item`, and `refused`. It is the first
family over wrappers that **render no element**: each of the package's parts adds its
behaviour to the one element it wraps, so a member lands on an element the app owns and
gives it no body (no fill, border or padding) — only what dragging means. The bodies are
`list` and `item`, plain parts for a page that has none of its own. Its values are the
other packages': a held source lifts as a held Grid Layout card (`shadow-lg`,
`scale-102`, the grabbing cursor, the grab cursor only without a handle), the handle is
`tile.dragHandle`'s grip button (the `handle` family is a resize bar's, drawn by an axis;
a drag handle is not), a drop target is the libraries' drop outline (`dock.dropIndicator`'s
and the placeholder's 2px `ring` stroke, dashed, over `ring/15`) drawn as an inset
**outline** so the target's geometry never moves — at half strength while a drag it
accepts runs (`data-dnd-active`) — and the overlay is `tile.dragPreview`, on the overlay
tier. It declares two palettes: the overlay's `palette-raised` (it is portalled into the
body, out of the app's palette scope) and `refused`'s `palette-danger`, which `Droppable`
adds from its state as Grid Layout's `Root` does; the rows (`item`) are raised cards. The
core moves elements with `translate`, so a sort's neighbours transition `translate` only
under `data-dnd-sorting` (removed in the frame of the drop, so the drop never animates)
and a draggable only at rest (it glides home on a cancel). `tests/drag.test.ts` pins it.

`query` is the seventh (Query Builder, §5, Epic #204): the `root`, a `group` and its
`header` and `actions`, the list of a group's children (`rules`) and each child's `item`,
a `rule`, the drag `handle`, the `combinator` (the package's cycle button) and the layer's
`combinatorControl` (a SegmentedControl), `not`, `empty`, the `dropIndicator`, and the
pieces for the controls the package leaves to the app (`select`, `value`, `valueSelect`,
`between`, `chips`, `toggle`). It reads as **a form, not a tree of cards**: a rule is a row
of the registry's controls (Select, Field + Input, Switch, Tags Input, Combobox, Clickable),
composed by import, never redrawn. Groups nest, so — like `split`, `tree` and `sheet` — no
member declares a palette, and a group has **no fill**: an invalid node arrives by palette
inheritance (`[data-invalid]` is `palette-danger`), so an invalid rule is red strokes and
red text over the transparent control boxes, never a red block. A group is
`foundation.panel`'s edge without its fill; its children step in by the tree's indent
(`ps-4`, the spacing scale, so density and RTL follow). A disabled node's controls are
disabled themselves and dim with `foundation.disabled`; the outermost muted node dims and
the nodes inside it do not compound (`not-in-data-muted`). The drag values are the other
packages': the handle is `tile.dragHandle`'s grip, the dragged node dims as
`drag.placeholder`, the target list shows `drag.droppable`'s dashed inset outline and the
indicator is `tree.dropIndicator`'s 2px `ring` line (a box around a group it drops into),
the one part the family positions. One attribute is the layer's: Root adds
`data-draggable` when its features include `dragAndDrop()`, so the handle shows the grab
cursor only where it drags. `tests/query.test.ts` pins it.

`pivot` is the eighth (Pivot Table, §5, Epic #207): the `root`, the field list's `areas`,
each area's `zone`, `areaLabel`, `area` and `areaEmpty`, a `field` and a `value` (chips)
with their `fieldLabel`, the `dropIndicator` and the `dragPreview`, the table's `frame`,
`table`, `head`, `row`, `corner`, `headerCell` with its `headerLabel`, `cell`, a group's
`toggle` (and a leaf's `toggleSpace`), and the pieces for the controls the package leaves to
the app (`filterTrigger`, `filterContent`, `filterValues`, `filterValue`, `count`,
`valueTrigger`, `valueContent`, `valuePicker`, `valueRemove`). It is **Data Grid's
sibling**: `sheet`'s cell padding (`px-3`), `line` rules, header type and `soft` fill, body
text, frame and row hover, at the grid's heights (nine steps a row, ten a column header)
set on the cells — the package measures the lines it virtualizes, so density moves them
with no option. It differs where a pivot does: the rules are drawn per cell over separate
borders (a sticky cell keeps its own), the row headers are full `contrast` over their row's
opaque fill with a rule at their inline end, indented four steps a depth from
`--pivot-depth` (which the styled HeaderCell sets from its state, as the package leaves the
indentation to the app), and totals are bold on `soft`. With `virtualization()` the head
and the row headers are sticky by the package's style: the head is a stacking context
over the row headers, its corner over its column headers. Like `sheet`, no member declares a
palette. The field list reuses the other families' values: fields, values and the preview
are `chip.item`'s soft badge, an area is the dashed `line` box of an empty drop area that
a drag targeting it outlines as `drag.droppable` does, the drop line is the `ring` line
of `tree` and `query` and, in the unused area it covers, `dock.dropIndicator`'s box; the
toggle is `tree.toggle`'s chevron. A field is a tab stop only with `dragAndDrop()`, so its
grab cursor reads `[tabindex]`: the layer adds no attribute. `tests/pivot.test.ts` pins it.

`graph` is the ninth (Flow, §5, Epic #211; not `flow`, which would read as a layout flow):
the `root`, the `background`, a `node` and a sub-flow's `group` with its `groupLabel`, a
handle's `port`, the `edge`, its `edgePath`, `edgeHit` and `edgeLabel`, the
`connectionLine`, the `reconnectAnchor`, the `controls` and the lock's
`toggleInteractive`, a node's or an edge's `toolbar`, the `selectionBox`, the
`nodesSelection`, a `panel` over the canvas, and the features' `minimap`, `minimapNode`,
`minimapMask`, `resizeHandle` and `resizeMark`, with `refused`. The Viewport, the Nodes'
and Edges' layers and a NodeResizer's box have no member: they are the engine's boxes. It
is **Grid Layout's sibling**: the root is Data Grid's panel frame (`foundation.panel`), a
node is `tile.item`'s card without `palette-raised` — the panel's values with the light
shadow, lifted while dragged — so a palette swap on the root reaches the nodes' selection
too; what floats over the canvas (the controls, a toolbar, a panel, the minimap) is
`foundation.raised`, and the controls are a vertical Button Group of icon Clickables. "On"
is `ring`: a selected node's border and a 1px ring, a selected or focused edge (an SVG
group draws no outline, so an edge's focus is its line), the handle a connection starts
at or would end at, the connection line, the selection box (a 1px `ring` stroke over
`ring/15`, Event Calendar's selection). A node shows the grab hand where it drags: the
Root adds `data-draggable` when its features include `drag()` (Query Builder's
attribute), and a locked flow (no `data-interactive`) shows none. The SVG parts take every colour from the palette's roles (`stroke-palette-*`,
`fill-palette-*`, the background's marks in `currentColor` from `text-palette-line`). A
refused connection is `palette-danger`, added by Handle and ConnectionLine from their
state, the one state read in React. A resize corner draws `handle.edgeMark`, Grid
Layout's mark. The canvas is a coordinate space: the handles' sides and the resize
corners are physical and RTL does not mirror them, while the panels over it sit on logical
sides. `tests/graph.test.ts` pins it.

`schedule` is the tenth (Event Calendar, §5, Epic #215; not `calendar`, the date grids'
family below): the `root`, the `toolbar`, its `title` and `chevron`, a `viewButton`, the
month's `dayGrid`, `columnHeaders`, `columnHeader`, `week`, `weekNumber`, `day`,
`dayHeader`, `dayNumber`, `dayEvents`, `more` and `morePopover`, the time grid's
`timeGrid`, `allDayRow`, `allDayLabel`, `scroller`, `body`, `slotRow`, `slotLabel`,
`slot`, `columns`, `column` and `columnEvents`, the events' `segment` and `timeEvent` with
their `eventTitle` and `eventTime`, the list's `list`, `listHeading`, `listDay`,
`listEvent` and `empty`, and the features' `selection` (with `pending`), `dragPreview`
(with `external`), `resizeHandle`, `nowIndicator` and `businessHours`. The Weeks, Days,
SlotRows, Slots and ListDays have no member: they render no element. It is **`sheet`'s
sibling**: the grid is Data Grid's panel frame ruled by `line`, its header on `soft`. A day
shares the date picker's cell states (today `foundation.current` on its number, a day
outside `validRange` `foundation.disabled`; a day outside the month only turns its number
secondary, since it holds events and takes drops). An event is the Badge's soft chip
(`soft` behind `accent`) in the palette the app gives it per event, from the part's
className function — never a colour; a timed event adds a 1px `base` ring so overlapping
events stay apart. The drag preview is `tile.placeholder`'s dashed `ring` box, solid from
outside; the selection `graph.selectionBox`'s solid box, dashed while drawn — the two
states read in React, since no attribute marks them. The now indicator is the only member
with a palette (`palette-danger`'s line). The geometry the engine reads — a lane
(`--calendar-lane-size`, `--spacing(5)`), the gap between days' events
(`--calendar-day-gap`) and the time axis (`--calendar-row-inset`) — is set from the
spacing scale, so density reaches it. A resize grip does not use the `handle` family,
whose mark reads an orientation the event's handle does not carry. `tests/schedule.test.ts`
pins it.

`timeline` is the eleventh (Gantt, §5, Epic #219): the `root` and its `probe`, the scale's
`scale`, `scaleRow` and `scaleCell`, the list's header (`listHeader`, `listHeaderName`,
`listSpacer`), the rows' `row`, `cell`, `nameCell`, `name` and `toggle`, the
`timelineCell`, the `bar` and its `progress`, the links' `links` and `link`, `danger`, and
the features' `resizeHandle`, `progressHandle`, `dragPreview`, `linkHandle`, `linkPreview`,
`baseline`, `dropIndicator` and `zoomControl`. The Rows have no member: the layer adds no
class to the rows' layer. It is **`sheet`'s sibling** as `schedule` is: the list reads as
Data Grid's rows (`sheet.row`, the cell's padding and secondary text, sticky cells opaque
from their row's fill as a pinned column) and the scale as its header (`soft`, a `line`
rule, the header's weight); the toggle is `tree.toggle` (a `data-disabled` row keeps its
room as a tree's leaf) and the name column indents by the tree's four steps per level. A
bar is the Badge's soft chip (`soft` behind `accent`) with its progress in `accent`, a
summary a thinner `accent` bar, a milestone an `accent` diamond; a held bar lifts as a tile
and the drag preview is `tile.placeholder`'s dashed box; a link is `graph.edgePath`'s
stroke, the link being drawn `graph.connectionLine`'s; the drop indicator is
`tree.dropIndicator`'s line and `dock.dropIndicator`'s box. `danger` is the only member
with a palette: the critical path and a refused candidate, added by the parts from their
state (a palette is not a utility). The list's widths (`--gantt-name`, `--gantt-column`)
and a bar's place in its row are set from the spacing scale; the row height is the
model's, in pixels, kept by the styled Root on nine steps (the probe, Data Grid's), so
density reaches the engine. `tests/timeline.test.ts` pins it.

`calendar` is the date grids' family (Epic #162): every calendar (day, range, multiple,
month, year and their ranges), the presets and the view trigger, and through them the pickers'
popups (a picker is `field.row` + `popup.content` + a calendar, no family of its own). A cell is
two elements: the primitive's `td`, the focus target (`focusInset`) and a range's ground, and the
date's box inside it, which carries the states. The wrapper maps the cell's state onto the
attributes the foundation's members already read — a chosen date or a range's end gets
`data-checked` (`checked`), today `data-active` (`current`), a disabled, unavailable or
outside-month date `data-disabled` (`disabled`) — so no state is written in the family's own
words. A range's middle is one `soft` band behind the boxes, drawn with logical insets from the
start's centre to the end's and rounded at a week's ends, so it joins the same way in RTL. The
date and time fields are `field`'s (`segments`, `segment`, `separator`): the control is only its
middle. Every one of these components is primitives-backed (§5).

`toast` is the notification stack's family (Epic #166): the viewport in the page's corner
(bottom, inline end), the toast card (`foundation.overlay`), its content row, icon, title,
description, actions and close. Both bases describe the stack with the same CSS variables and
attributes (`--toast-index`, `--toast-offset-y`, `--toast-height`, `--toast-swipe-movement-*`,
`--toast-frontmost-height`, `data-expanded`, `data-limited`, `data-swipe-direction`), so the family
reads only those: collapsed, the older toasts peek above the frontmost one and their content fades
(`data-behind`); expanded, each stands at its offset. A toast's status is the palette class on its
icon, never on the card. A Menubar adds no family: its menus are the menu factory's, and its items
are the `menu` family's `barItem` member. The popup box carries its own `z-50 outline-none`:
passed as a string argument (`popup.content("…")`), tailwind-variants dropped them, and
`tests/popup.test.ts` now refuses a family member called with a string.

`color` is the colour controls' family (Epic #169): the 2D area and its thumb, the hue wheel's
ring, a channel slider's track and thumb, a swatch and a swatch picker's option. Their ground is the
colour being picked, so it is never a palette role: each Fragiola Primitives part sets it as a CSS
variable (`--color-area-background`, `--color-wheel-track-background`,
`--color-slider-track-background`, `--color-swatch-color`, each thumb's `--color-*-thumb-color`)
and the family only reads them. What shows through a transparent colour is a checkerboard in the
palette's `line` and `base`. Every thumb is the foundation's `knob` with the colour inside it and a
`contrast` hairline around it, so it reads over white, black and saturated colours in both themes
(`scenarios/color/thumb-contrast`); the area's thumb holds two hidden range inputs (`focusNested`),
the slider's and the wheel's thumb is itself the slider (`focus`). A swatch picker's chosen option is
`checked` (a `ring` frame), mapped from the primitive's `data-selected` as the calendar's dates are.
The Color Field and the picker's controls add nothing to it: a field is `field`'s, the popover
`popup.content`. Every one of these components is primitives-backed (§5).

`chip` is a value shown as a small tag (Epic #172): a Combobox's chosen items, a Tags Input's
tags and a Tag Group's tags are one chip, so the Combobox's chip moved from an in-place class
string into the family instead of being copied (`tests/chip.test.ts` holds the users to it).
`group` is the wrapping row; `item` the soft badge with the badge's type (`text-xs font-medium`),
the standalone focus ring (a chip takes DOM focus) and the nested ring around a Tags Input's
in-place edit (`input`); `tag` an item a Tag Group selects, `checked` when chosen (the wrapper maps
the primitive's `data-selected` onto `data-checked` through the bridge's `renderMarked`, as the
swatch picker does) and `disabled`; `remove` what a chip's remove button adds to the ghost square
Clickable (the inline end, the chip's own text colour, so it reads on a checked tag). Editable
and Rating add no family: Editable's area is `field.row` stroked only while editing, and a
Rating's filled star is "on" (`ring`) over an empty one in `line`.

`file` is dropping and listing files (Epic #172), after Untitled UI's file upload: the drop
target (`dropZone`, a dashed `line` box with the `hover` fill and the standalone ring; while files
are dragged over it, `data-drop-target`, the libraries' drop outline: a dashed `ring` stroke over a
`ring/15` fill, Grid Layout's placeholder), its featured `icon`, the `list`, a file's row (`item`, a
control box, so `palette-danger` makes it a red stroke with red text), `rejected` (that palette,
added from the Item's state as Grid Layout's `refused`), the `preview` square and its `image`, and
the `text` column with its `label`, `name` and `meta`. Drop Zone's target and File Upload's
Dropzone are the same member. Clipboard adds no family: its Control is `field.row`, its Trigger a
ghost Clickable that turns `ring` while copied.

`dock` dresses a headless package of its own (Dockable, see §5) instead of the base's primitives:
one member per part — tabset, header, tab, panel, splitter, drop indicator, border —
reading the package's `data-*` state with Tailwind's data variants. It paints the
whole layout from **one** palette, the root's, so a palette class on the root
re-tints every part: tabsets stand apart from the floor by their line (they are
structure, square at every radius level: §4, "Radius roles"),
never by a second palette, which would redeclare `ring` and swallow a surface-ring
swap. It has no tokens: Dockable's own examples size the layout with ~25 `--dk-*`
custom properties, and here the spacing scale and `h-control`
do it. Its tab takes the values of `tabs`' tab, except the radius (a dock tab is
square), without sharing a member — the two
read different state — and a test pins the shared values on both sides.

### Families are shared `tv()`, with zero variants

Variation becomes a **named member**:

```ts
export const menu = {
  item:           tv({ base: "…" }),
  selectableItem: tv({ extend: item, base: "pe-8 ps-1.5" }),  // has an indicator
}
```

As a CSS override, `pe-8` is silent — you cannot tell intent from drift. As a named
member it documents itself, and drift becomes impossible by construction.

**A variant is only justified when two components need different values and both are
right.** If one side is arbitrary, unify.

### Normalize state before sharing

Libraries disagree on what "the active item" is — `:focus`, `[data-highlighted]`,
`[data-selected]`. While three selectors mean one thing, shared style cannot be
written once. Normalize in CSS, in one place:

```css
@custom-variant highlighted (&:is(:focus, [data-highlighted], [data-selected]));
```

A new library is one more selector here. This is cheaper than a React translation
layer per component.

The rule is for state that means *the same thing* across libraries. Dockable's states
(`data-selected`, `data-active` on the tabset, `data-dragging`, `data-drop-kind`) are
its own, read by one family, so `dock` reads them directly and the theme gains no
variant. Splitter's (`data-dragging`, `data-collapsed`, `data-collapsible`) are the
same case for `split`, Tree's (`data-selected`, `data-focused`, `data-expanded`,
`data-renaming`, `data-load-error`, …) for `tree` — a tree's `data-selected` lights a
row while focus is elsewhere, so it is not the `highlighted` variant — and Grid
Layout's (`data-dragging`, `data-grabbed`, `data-dropping`, `data-drop-refused`,
`data-static`, `data-side`, `data-kind`, …) for `tile`, Data Grid's (`data-active`,
`data-interacting`, `data-editing`, `data-loading`, `data-pinned`, `data-sort`, …) for
`sheet`, and DnD's, namespaced (`data-dnd-dragging`, `data-dnd-over`, `data-dnd-refused`,
`data-dnd-sorting`, `data-dnd-swap-target`, …), for `drag`, and Query Builder's
(`data-muted`, `data-invalid`, `data-not`, `data-empty`, `data-drop-target`,
`data-position`, `data-copy`, …) for `query`, and Pivot Table's (`data-axis`,
`data-subtotal`, `data-total`, `data-expanded`, `data-missing`, `data-drop-target`,
`data-orientation`, …) for `pivot`, and Flow's (`data-selected`, `data-dragging`,
`data-connecting`, `data-valid`, `data-invalid`, `data-reconnecting`, `data-animated`,
`data-position`, `data-variant`, …) for `graph`, and Calendar's (`data-today`,
`data-outside`, `data-continues-before`, `data-continues-after`, `data-business-hours`,
`data-edge`, `data-grabbed`, …) for `schedule`, and Gantt's (`data-summary`,
`data-milestone`, `data-critical`, `data-non-working`, `data-unit`, `data-end`,
`data-drop-position`, …) for `timeline`.

### One visual language, one foundation family

Sharing a skeleton inside a family is not enough. Families that never share a member
still have to answer the same visual questions: what a control box looks like, how
focus is drawn, what "on" and "selected" are. Before the visual-language pass each
family answered them in its own words, and the registry read as several designs. The
answers are written down in **[`visual-language.md`](visual-language.md)**. They live
in one family, `foundation`, whose members (`focus`, `focusInset`, `fieldFocus`,
`box`, `hover`, `highlighted`, `checked`, `rail`, `knob`, `disabled`, `secondary`, `grip`,
and the surface tiers `panel`, `raised`, `overlay`)
every other family composes inside its own `tv()`:

```ts
const row = tv({ base: [foundation.box(), foundation.fieldFocus(), "…"] });
```

`tests/foundation.test.ts` fails when a file other than the foundation spells one of
its ideas (a `palette-ring` outline, the `soft` hover, the `highlighted` fill, the
`checked` fill).

### One design across Special

The eleven special families were written one Epic at a time, each comparing itself with
the closest family before it (S4). Epic #222 compared them all at once, idea by idea,
and left one value per idea (`visual-language.md`, "Drag, drop and grids"). Where a
family can compose the value it does, from `foundation` (the owner of an idea three or
more families use): `grip`, the drag handle's square (Grid Layout, DnD, Query Builder),
`panel`, the frame (Data Grid, the pivot's table, Flow, Event Calendar, Gantt), `overlay`,
a card's floating copy (Grid Layout, DnD), `focusInset`, focus inside a grid. Where a
family reads the idea from its own package's state — a data variant on an attribute only
that package sets (`data-[drop-position=inside]:`, `data-dnd-dragging:`) — no member can
be composed, so the value is pinned instead. `tests/special.test.ts` does both: it fails
when a family spells the grip or the panel frame, and when a family's member for a
shared idea lacks the idea's value. It also holds every special item to S1–S8's
mechanical pieces (the item, the pinned range and its release-age exclusion, one
namespace over the aliased package, one family without variants, one
`Template.Simple`, the docs page, the overview row, the sidebar entry, the parts and
matrix scenarios).

Values the audit unified (the families that moved): the drop box's `ring/15` fill
(Tree's and Query Builder's `inside` box had none); a selection box's `ring/15` (Flow's
was `ring/10`); a floating copy's `scale-102` (Grid Layout's preview and Pivot Table's
chip had none, DnD's overlay had it); the item left behind at `opacity-50` (Event
Calendar's held event was at 60%); the drop line under the pointer (Gantt's was not);
the first tree level three steps in (Gantt's names were two in, beside list cells at
`px-3`); today in a time axis's header in `contrast` at the header's weight (Gantt's was
also `font-semibold`); the frame and the grip composed instead of spelled (Data Grid's
and the pivot's frames, the three drag handles, Grid Layout's preview). Flow's nodes
gained the grab hand at rest every other dragging family shows.

Differences that remain, each with its reason:

- **A held item's scale.** `scale-102` lifts a card, a DnD source and every floating
  copy. A Flow node, a calendar event and a Gantt bar only take the shadow: a node's
  handles are measured for its edges, and an event's or a bar's extent is its time — a
  2% wider bar would misstate its dates.
- **Dashed or solid.** The drop box is one stroke, and each package tells two drops apart
  with the dash: Dockable dashes a drop at the layout's edge (a new row), Grid Layout and
  Event Calendar draw solid where an item comes from outside, Query Builder dashes a copy,
  Gantt draws its preview solid while a bar is held by the keyboard (the bar itself then
  carries the dashed ring, since a bar is not the focus target: its cell is).
- **The drop box's radius** is the radius of what it frames: `rounded-md` around a tree
  row, `rounded-sm` around an event, `rounded-lg` around a card (Grid Layout), a group
  (Query Builder) or a pivot area, square around a tabset or a Gantt row.
- **Outline or border.** DnD's drop target is drawn as an inset outline, at half strength
  while a drag it accepts runs, because the target is the app's element and its geometry
  must not move; every other drop box is an element of its own.
- **The drop line's stacking.** Gantt's line is `z-1`, above the sticky list cells and
  under the sticky scale; the others are `z-10` over their rows.
- **The toggle.** Tree's and Gantt's chevron is `size-4` decoration inside the focused
  row; Pivot Table's is a `size-5` Clickable, since a pivot's row header is a cell whose
  toggle takes the press.
- **The cursor of an event, a bar, a tree row or a dock tab.** Calendar events and Gantt
  bars keep the default cursor: a press selects them first, the drag starts past a
  threshold, and their resize edges carry their own cursors. A tree row (the default
  cursor) and a dock tab (the pointer of a tab) are the same case: a press selects, so
  neither shows the grab hand at rest; the tree shows `grabbing` while a row is held.
- **A drop target that is not a box.** The tree that is the target of a drag (from
  another tree, or by the keyboard) frames itself with the 2px dashed `ring` outline and
  no fill, since its rows keep their own. Dockable's border strip lights `soft` while a
  tab is over it: it is a bar, and the drop indicator already draws the box. Grid
  Layout's root shows the dashed outline alone: its placeholder shows the landing.
- **The empty drop area** (a sortable list, a query group or a pivot area with no item)
  is one box, `rounded-lg` with a 1px dashed `line`: a border where the box is the
  family's own element, an outline where it is the app's (`drag.sortableGroup`).
- **Header type.** A column's title (Data Grid, Pivot Table) is `text-sm` in `contrast`;
  a time axis's labels (Event Calendar's weekdays, Gantt's scale) are secondary
  `text-xs`, labels of an axis, not titles. Gantt's list header shares the scale's row,
  so it takes the scale's `text-xs`.
- **A scale cell's padding.** `px-2` on a day or an hour (a column a few steps wide);
  `px-3` on every other cell.
- **The selection rectangle around Flow's selected nodes** is dashed over `ring/5`, not
  `ring/15`: it lies over the nodes it frames, which must stay readable.

---

## 3. Composition: primitives, `render`, factories

**Every component points at existing primitives.** A dialog title is not a new class —
it is the text primitive wearing the dialog's a11y wiring:

```tsx
const DialogTitle = (props) => (
  <DialogPrimitive.Title render={<Text.Heading as="h2" />} {...props} />
)
```

Behavior and accessibility come from the library; appearance comes from the design
system; `render` stitches them. Fusing both into a CSS class is what produces 17
title classes.

**`render`, never `asChild`** — one polymorphism mechanism, matching both bases (§5, "Bases").

### When parts are identical, share the wrapper

Some primitives are literally the same object across components — on both bases,
`ContextMenu.Item === Menu.Item`, with only `Root` and `Trigger` differing. There,
write the wrappers once as a factory and **inject the namespace**:

```tsx
export const ContextMenu = { Root: CM.Root, Trigger: CM.Trigger, ...createMenuParts(CM) }
```

Injecting rather than importing one namespace directly means that if the library ever
diverges, each component inherits the divergence instead of being silently pinned to
the wrong primitive.

### The structural rule that removes duplicate components

**A control never carries its own body.** Border, background, height and focus ring
belong to the field frame, never to the input.

This is what collapses three ways of writing an input into one. shadcn needs a second
border-less input because its `Input` carries a border, which would double inside a
group. With the body owned by the frame, a new control — numeric, multi-select, color
picker — is only its own middle.

### Templates: a composition, not a component

A component with many parts ships one **template**: the parts assembled into the
common case, so a page does not re-assemble them every time —
`Input.Template.Simple`, `Dockable.Template.Simple` (the whole docking layout
from a model and a tab's content), `Splitter.Template.Simple` (a separator with
its grip between the panels it is given; two props), `Tree.Template.Simple` (the
whole tree, with the UI of each feature the model has installed — read from the
model, never from a prop; four props), `GridLayout.Template.Simple` (a whole
dashboard; four props) and `DataGrid.Template.Simple` (a whole grid, with the piece of
each feature installed; five props), `Dnd.Template.Simple` (a whole sortable list from
items and a reorder callback; seven props) and `QueryBuilder.Template.Simple` (a whole
query builder from its fields; four props) and `PivotTable.Template.Simple` (a whole
pivot table, its field list over the table, from its records and fields; six props) and
`Flow.Template.Simple` (a whole node editor from its nodes and edges, with the controls
and the minimap; seven props). The
rules are the same for all:

1. no style of its own — nothing beyond the parts and their family members;
2. no appearance props;
3. one `className`, to the main piece — the palette channel;
4. at most seven props, flat (no `*Props` bags); behaviour props are forwarded.

A layout that outgrows the template copies it and edits the parts. Other templates
are examples to copy, never registry code: the registry ships one per component.

### One export per component

`DropdownMenu.Item`, not `DropdownMenuItem`. You remember the component, not its
fifteen part names. This costs tree-shaking, which is acceptable: parts of one menu
are used together, and copy-paste distribution only ships what is installed.

---

## 4. Scales come from Tailwind

Spacing, typography and breakpoints use Tailwind's scales — no parallel system.
They are continuous scales without semantics: `md` says nothing that `4` doesn't, and
a second scale means two live systems. Odd values from a design use arbitrary values
(`p-[3px]`): local, explicit, greppable.

Radius and control height **are** design-system decisions and stay as tokens.

### Six design axes, set per subtree

Spacing, radius, typography, elevation, motion and the resize handle are **axes**: a
`data-*` attribute on any element, inherited by its subtree, with a few named levels.
The default level is the absence of the attribute and keeps the values the library had
before the axes.

| axis | attribute | levels | token |
|---|---|---|---|
| spacing | `data-density` | compact, snug, default, comfortable, spacious | `--spacing` (and `h-control`, 9 steps of it) |
| radius | `data-radius` | flat, subtle, default, rounded, full | `--radius-sm/md/lg/control/pill` |
| typography | `data-text` | small, default, large | `--text-scale` (every `text-*`, and the icon sizes) |
| elevation | `data-elevation` | flat, subtle, default, raised | `--elevation-*` (behind `--shadow-*`) |
| motion | `data-motion` | none, fast, default, expressive | `--motion-scale` (every duration) |
| handle | `data-handle` | line (default), grip, dots, ide | `--handle-rest`, `--handle-mask` (the resize handle's mark), `--handle-seam` (`ide`) |

This is the answer to shadcn's styles (`style-vega.css`, `style-lyra.css`, ...): eight
files of about 1,800 lines, each redefining every component's `cn-*` classes. Each one
bundles spacing, radius, type and focus, and is chosen at install time. Here an axis
**only sets tokens**. A component has no variant, prop or class for any axis (rule 4),
and the axes change independently, at runtime, per subtree. The values of every level
are pinned in `packages/registry/tests/design-axes.test.ts`, and the user-facing page
is `site/docs/architecture/design-axes.mdx`.

**The runtime-token rule.** A token an axis changes must reach its utility as `var()`.
An inlined value cannot be overridden in a subtree, so the axis would silently do
nothing (rule 8: verify by compiling). Tailwind 4.3 inlines more than it seems, so
`global.css` uses three forms:

- **A plain `@theme` token.** Radius uses it: Tailwind emits it on `:root` and
  `rounded-*` reads `var(--radius-*)`. Under `@theme inline`, `rounded-md` compiled to
  `border-radius: 8px`.
- **An `@theme inline` token whose value is an expression over an axis variable.** The
  expression is inlined, so it is computed **where the utility is used**. `h-control`
  is `calc(var(--spacing) * 9)`, `text-sm` is `calc(0.875rem * var(--text-scale, 1))`
  and `duration-200` is `calc(200ms * var(--motion-scale, 1))`; Tailwind's
  `--transition-duration-*` namespace overrides the numeric `duration-*` classes. The
  same expression declared as a custom property on `:root` would be computed once, on
  `:root`, and inherited as a fixed length, so a nested level would never reach it.
  That is also why radius levels set literal values instead of deriving `sm`/`lg` from
  one base.
- **An indirection for shadows.** Tailwind always inlines a shadow's value (it rewrites
  the colours to inject `--tw-shadow-color`), so `--shadow-md` is `var(--elevation-md)`
  and the levels set `--elevation-*`. The cost is that `shadow-<color>` no longer tints
  these shadows; the registry uses none.

**Radius roles: the shape policy.** The radius axis exists to change the look of
**things you press and things that float**. It must not turn a working layout into a set
of pills. So every corner has one role, the role says which member it takes, and one
role takes none:

| role | what | radius | follows the axis |
|---|---|---|---|
| **control** | something you press or type in, standing on its own: Button / Clickable, the field box, select and combobox triggers, a toggle, a navigation trigger, an OTP slot, a pagination button | `rounded-control` | yes (a pill at `full`) |
| **pill** | a pill by style: Badge, a chip, Switch and its thumb, the drawer handle, a track (slider, progress, meter), a resize grip | `rounded-pill` | yes (square at `flat`) |
| **circle** | an intrinsic circle: avatar, radio, a slider's thumb, a port, a status dot | `rounded-full` | never |
| **container** | something that stands on the floor or floats over it: Card, a raised tile, an overlay (popover, menu, dialog, drawer, toast), a standalone accordion or collapsible, the frame of a special component | `rounded-lg` | yes |
| **item** | an item inside a container that packs it: a menu item, a listbox option, a command row, a calendar day, a tree row, a tooltip, the grip | `rounded-md`, or `rounded-sm` on a grid (an event, a Gantt bar); floor 0 | yes, nested |
| **small mark** | a checkbox's box, a text link's focus box, `kbd`, a tab's close button | `rounded-sm` | yes |
| **structure** | a part of a layout that meets another part or the frame edge to edge, or that tiles: Dockable's tabsets, their header and tabs, its border bars and panels; Splitter's panes; the cells, rows, headers and time axis of Data Grid, Pivot Table, Gantt and Event Calendar; Grid Layout's cells; a block's shell regions (header bar, docked sidebar, footer bar) | **square**: no radius class, or `rounded-none` over a component's own | **never** |

The rule of thumb: **what you press or what floats follows the axis; what builds the
layout stays straight.** A special component is a framed tool: its frame is a container
(it follows the axis, and clips what is inside it), its inside is structure. The cases
decided:

- **Dockable.** Tabsets, the tab strip, each tab, the active-tab marker, border bars,
  panels, popout chrome, the drop indicator and the edge indicator are structure: square
  at every level, with flat tabs (state by fill and the marker's underline, never by a
  rounded chip). The root draws no frame (no border; the gutter separates the tabsets),
  so it takes no radius or clip of its own: rounding a frameless box would only cut the
  square tabsets' corners. A host that frames the dock is the container.
- **Tabs.** A standalone tab list is a control group and its tabs keep `rounded-md`, also
  when it switches views inside a bar. An editor's tab strip is structure: the app writes
  `rounded-none` on its tabs. Dockable's tab shares `tabs`' other values, not the radius.
- **Grids** (Data Grid, Pivot Table, Gantt, Event Calendar). The frame is a container;
  header, cells, rows and pinned columns are square. A Gantt bar and a calendar event are
  items on the grid: `rounded-sm`, capped by the cell. A date picker's day is an item
  (`rounded-md`), never a circle.
- **Grid Layout.** The grid's cells are structure; each card on it is a container. The root draws no frame: its radius only shapes the dashed outline of the area a drop lands in, a container's.
- **Splitter.** Panes are structure; the handle keeps the `handle` family's pill mark.
- **Flow.** The canvas is structure; a node is a container, a port a circle, an edge
  label a pill.
- **Tree.** Rows are items, also when the tree fills a docked pane.
- **Blocks.** Shell regions (a header bar, a sidebar docked against the edge, a footer
  bar) are structure; an inset sidebar or content area that stands apart from the frame
  is a container; cards and controls keep their own roles.
- **The focus ring and the drop box** take the radius of what they surround: a
  structural tab gets a square ring, a drop on a tabset a square box.
- **A slider's thumb** stays a circle on a pill rail.

`tests/shape.test.ts` holds it: every family member that draws a corner is classified
there and must carry its role's radius, a structure member may carry none, and an
arbitrary radius must be an expression over a radius token that reaches 0 at `flat`. A
new rounded member fails until it is given a role.

The field box caps `--radius-control` at half the control height, so a textarea never
becomes a stadium. Nested radii have a floor at zero. Dockable's header keeps a fixed
`2.25rem` floor instead of `min-h-control`, because edge docking needs about 30px at any
density.

**The handle axis.** Splitter, Dockable and Grid Layout draw one resize handle (the
`handle` family, §2), and `data-handle` chooses its look: `line` (the rule
alone at rest, a pill on hover, drag and focus); `grip`, the pill shown at rest; `dots`,
three dots; `ide`, the VS Code look (no gap, no mark, a 1px rule that brightens on hover
and thickens into a 3px `ring` bar while dragged or focused). It is the only axis whose
levels are shapes rather than steps, and the only one whose default has a name: `line`
is written out too, so a subtree under another level can return to it (absent still
renders `line`). Like every axis it only sets tokens — `--handle-rest`, the mark's
opacity at rest; `--handle-mask`, an image that cuts the pill into three dots
(`radial-gradient` in a `mask-size` of a third of the mark's length) or `none`; and
`--handle-seam`, 0 or 1 under `ide` — and all reach the classes as `var()` or as
expressions over them: the hovered rule mixes `ring` by `1 - seam` (else the `line`
brightened towards `contrast`), the dragged rule is `1px + 2px × seam`, a bar's mark is
lit to `1 - seam`, and Dockable's gap, gutter and tabset border scale by
`1 - seam` (its splitter keeps `max(1px, …)`, the seam the engine measures, and a 9px
hit area as a `::before` overlay). No React reads the attribute, and a level re-draws
every handle under it without a render. The rule is centred with symmetric insets
(`calc(50% - bar / 2)`), so a 3px bar on a 1px edge stays centred in both directions. The mark lines up
with its bar through two custom variants, `handle-vertical` and `handle-horizontal`, that
read its direct parent's `data-orientation` (or a Grid Layout `data-side`).

**Icons follow the text axis**, not spacing. The `--size-icon*` tokens (`size-icon-xs`,
`size-icon-sm`, `size-icon` and `size-icon-lg`, equal to `size-3`, `size-3.5`, `size-4`
and `size-6` at the default) scale with `--text-scale`. The `--size-*` namespace
generates only `size-*`, never `p-`, `gap-` or `w-`. `cn.ts` registers them, and the
`control` and `pill` radii, with tailwind-merge.

**Motion.** `none` makes every transition and enter/exit animation instant (both bases
unmount on the next frame), and `prefers-reduced-motion: reduce` forces `none`
whatever the attribute says. An element animated by tw-animate-css carries a
`duration-*` so its animation scales too (tw-animate reads `--tw-duration`).

**Portals.** An axis set on a subtree does not reach popups portalled to `<body>`.
Setting it on `<html>` covers everything, as the playground does.

**RTL is an MVP goal.** Logical properties on the inline axis (`ps`/`pe`,
`border-s`/`border-e`, `start`/`end`); the block axis stays physical. Where no logical
utility exists, use the `rtl:` variant — including for directional icons, which are
easy to forget.

**A component may own a container threshold, never a viewport breakpoint.** The
sidebar decides between its column and its Drawer from its Provider's width (42rem,
`@2xl`), not the window's. Breakpoints stay the application's decision, and the
component behaves the same full-page, in an iframe or in any box it is put in.

---

## 5. Distribution: shadcn's registry format

Fragiola publishes a registry in **shadcn's format**, consumed by their CLI:

```json
{ "registries": { "@fragiola": { "url": "https://fragiola.com/r/{name}.json" } } }
```

```
npx shadcn@latest add @fragiola/dropdown-menu
```

**Why not our own CLI:** theirs already resolves the dependency graph recursively,
deduplicates, installs npm packages and writes files to the right targets. Reusing it
means no CLI to maintain and instant reach — anyone already on shadcn can install
Fragiola today.

`registryDependencies` is what makes installing `dropdown-menu` pull `menu` and
`popup`, and what makes installing `context-menu` afterwards write **one file**. The
style deduplication holds at distribution, not just in source.

The cost: their `type` is a closed enum, so families publish as `registry:lib` and
palettes as `registry:file`. The label is lost, the behavior is not. And the format has **no
versioning, therefore no update** — whoever installs keeps a frozen copy. That is
inherent to copy-paste distribution.

**Why `fragiola add` exists now.** The reason to "consider our own CLI" arrived with
the frameworks (below), not with updates: shadcn's CLI installs React, shadcn-vue's
installs Vue, and Angular has no such CLI. `fragiola add` (fragiola/cli, contract v1.10
`registry.frameworks`) reads the same registry format for every framework, rewrites
`@/` and `#/` imports to the project's aliases and writes each file to its target.
shadcn's CLI stays a supported way in for React, and shadcn-vue's for Vue: the
registry is still plain shadcn format.

### Bases

Like shadcn/ui, which offers its components on Base UI, Radix and React Aria,
Fragiola UI offers them on more than one primitive library: its **bases**
(`packages/registry/bases.ts`). **Fragiola Primitives** (`@fragiola/primitives-react`)
is the default and is served at `r/{name}.json`. **Base UI** (`@base-ui/react`) is
served at `r/base/{name}.json`. The namespace is `@fragiola` on both, and the
registry URL selects the base, the way shadcn's `style` does. Fragiola has one style,
so the base is the registry's only dimension.

- **Only what imports a primitive is per base** (except the primitives-backed files,
  below). Such a file is written once per base at
  `registry/bases/<base>/<its path>` (`registry/bases/primitives/ui/dialog.tsx`).
  Families, styles, palettes, lib, hooks and the special components stay shared, so
  the "duplicated components" answer holds. shadcn copies every component, example
  and block per base; here only the files that wrap a primitive are.
- **One registry.json, every base.** Items name a file by its logical path
  (`registry/ui/dialog.tsx`). The build writes every item once per base, reading the
  base's copy and adding the base's package to the item's `dependencies`. The
  examples, the playground and `tsc` resolve `#/` the same way (the base's copy,
  else the shared file), and `FRAGIOLA_BASE` selects the base.
- **The UI adapts, the base never does.** A base file differs from its twins only in
  primitive wiring: imports, prop and type mapping, and a part rebuilt from the
  base's own parts. Classes, families and `data-slot` names never differ. A base
  library is never changed to match another, which is what lets Radix and React Aria
  join later. Each base's adapter is `lib/base.ts` (the `base` item): one set of names
  (`DirectionProvider`, `useDirection`, `useRender`, `CollapsiblePrimitive`,
  `PrimitiveProps`, `RenderComponentProps`, `POSITIONER_DEFAULTS`, `controlText`), one
  implementation per base. A component that needs the base's hooks and no primitive
  (the sidebar: `useRender` for its polymorphic parts, `useDirection` for its side)
  takes them from the adapter and stays one shared file.
- **A component only Fragiola Primitives has is primitives-backed.** A component Base UI
  also has is a per-base file pair, as above. One Base UI lacks (a segmented control, a
  password input, ...) is **one shared file that imports `@fragiola/primitives-react` on
  every base**, the way shadcn's Calendar uses react-day-picker on every base, and the build
  adds `@fragiola/primitives-react@0.3.0` to its item on every base
  (`PRIMITIVES_BACKED_DEPENDENCIES`). So every base offers the **same catalog**. These
  files are an explicit list in `bases.ts` (`PRIMITIVES_BACKED`), each with its reason and
  the Fragiola Primitives entry it wraps; the guard refuses any other shared or Base UI
  file that imports the package, and a listed one whose entry Base UI ships (then it is a
  per-base pair). The list's bridge, `lib/primitives-backed.tsx` (the `primitives-backed`
  item), hands them the base's direction — on Base UI, the direction of Base UI's
  `DirectionProvider` (`useProvidedDirection` in each base's adapter) — and types their
  props alike on every base (`PrimitivesProps`); `renderMarked` lets a wrapper mark a state the
  foundation reads (a chosen swatch's or tag's `data-checked`) while keeping the consumer's `render`. On Base UI, Base UI's `Field` does not
  reach a Fragiola Primitives control: its page says how to name it.
- **A behaviour a base decided differently stays its own**, documented under "Bases"
  on the component's page. Fragiola Primitives follows the APG first: menus and
  selects are non-modal by default, a select's list opens below its trigger, and
  tabs activate on focus.
- **Parity is tested, not promised.** `tests/bases.test.ts` fails when a base lacks
  a file, an export, a namespace or factory member, or a `data-slot` the default base
  has; when a file imports another base's library, or a shared file not on the
  primitives-backed list imports one; and when an item's `#/` imports
  are not shipped by the item or its registry dependencies on some base. Typecheck,
  `registry:smoke` and `check:embeds` run on every base (CI's "Registry smoke" and
  "Bases" jobs, a job per base, `check:embeds` in shards).

### Frameworks

The registry's second dimension, beside the bases: **React** is the default framework,
served at `r/` with its bases; **Vue** at `r/vue/` and **Angular** at `r/angular/`, each
on Fragiola Primitives only (fragiola/www `CONTRACT.md` v1.10 §7: the bases are the
first framework's). `packages/registry/frameworks.ts` lists them.

- **Only what holds a framework is per framework.** A framework's own files live at
  `registry/frameworks/<framework>/<its logical path>`; families, styles, palettes,
  `lib/cn.ts`, the icon sizes and the other framework-free `.ts` files stay shared and
  ship to every framework as they are (which is why the four React families without
  JSX are `.ts` sources, still installed as `.tsx` in React: a `.tsx` would hold a
  framework).
- **One manifest per framework.** `registry/frameworks/<framework>/registry.json` lists
  the items the framework has, with the same names and `registryDependencies` as
  React's; an item not ported yet is on the framework's pending list
  (`frameworks-pending.ts`), which only shrinks. The build adds the framework's
  Fragiola Primitives package to an item one of whose files imports it, and refuses a
  target placeholder (`@ui/…`): shadcn-vue writes a target as a path under the source
  root, so targets are `components/ui/…`, `lib/…`, `styles/…`.
- **The same catalog in each framework's idiom.** Vue: parts are single-file
  components reached through the item's `index.ts` (`Card.Root`), the consumer's
  `class` a declared prop merged with `cn()`, React's `render` the `as` prop and the
  `#render` slot (Fragiola Primitives' `renderPart`). Angular: parts are directives on
  the consumer's own element, which is Angular's `render` (`<div fuiCardRoot>`,
  selectors `[fui<ClassName>]`), a namespace is an array of them for `imports`
  (`CARD`), the consumer's `class` an input aliased `class` merged with `cn()` on the
  host, a primitive composed through `hostDirectives`. Classes, families and
  `data-slot` names are React's. Because Angular compiles its directives ahead of
  time, a React parts factory is abstract part classes the items extend, and an
  overlay's Content is a directive on the consumer's `<ng-template>` (`TemplatePart`)
  whose frame component renders the portal, positioner and popup around it while it
  is open.
- **Special components and blocks too.** Vue's special items wrap the libraries' Vue
  adapters (`@fragiola/<library>-vue`), S1–S8 in Vue's terms (`tests/special.test.ts`);
  Vue's blocks are `blocks/<name>/<name>.vue` under B1–B6 (`scripts/blocks.ts` with
  `framework: "vue"`). Epic #277 emptied Vue's pending list. Angular's special items
  wrap `@fragiola/<library>-angular` in React's module layout, each part named after
  its namespace member (`SplitterGroup`: one selector scope for every special), and
  its blocks are `blocks/<name>/<name>.ts` exporting one component (`framework:
  "angular"`). Epic #280 ported them all except the five blocks that compose a date
  picker, which Epic #290 ported with the date pickers on Fragiola Primitives 0.3.2:
  every pending list is empty, and the frameworks have strict parity.
- **Parity is tested.** `tests/frameworks.test.ts` compares every ported item's public
  names (in the framework's terms), `data-slot` names and family members with React's;
  a difference decided on purpose is an `IDIOMS` entry with its reason. The class,
  radius, spacing, palette and `cn()` guards read Vue and Angular sources too. Each
  framework has its own embed app (`examples/<framework>`, the same page, markup and
  messages as React's; `examples/shared` holds what they share), typechecked by its own
  checker (`vue-tsc`, `ngc` with strict templates, on TypeScript 6.0), and checked by
  `check:embeds` in CI's Frameworks job; the Vue registry is installed with the real
  shadcn-vue CLI by `registry:smoke --framework vue`, and the Angular registry with the
  released `fragiola add` into a fresh Angular 22 app by `registry:smoke --framework
  angular`.
- **Published on fragiola.com** (Epic #283, www contract v1.10): `project.json` declares
  the three frameworks, each with its install command (`registry.frameworks`: shadcn,
  shadcn-vue, `fragiola add`), and the bases as React's; `site:export` builds the three
  embed apps and the three registries, and the docs switch per framework
  (`<Framework>` blocks: the installation page, the components' usage snippets, the
  "Bases" notes, which are React's).

### Special components

Some components are too large to port into copy-paste source: a docking layout, a
data grid, a scheduler. They are published packages, and the registry item ships
**the styled layer over the package**: the package goes into `dependencies`, the
item writes the parts (dressed by a family) and one template. Dockable is the
first (`npx shadcn@latest add @fragiola/dockable` installs `@fragiola/dockable-react`),
Splitter the second (`@fragiola/splitter`, Epic #88), Tree the third
(`@fragiola/tree`, Epic #91), Grid Layout the fourth (`@fragiola/grid-layout`,
Epic #94), Data Grid the fifth (`@fragiola/data-grid`, Epic #98), DnD the sixth
(`@fragiola/dnd`, Epic #201), Query Builder the seventh (`@fragiola/query-builder`,
Epic #204), Pivot Table the eighth (`@fragiola/pivot-table`, Epic #207), Flow the ninth
(`@fragiola/flow`, Epic #211), Event Calendar the tenth (`@fragiola/calendar`, Epic #215),
Gantt the eleventh (`@fragiola/gantt`, Epic #219).
The model, the commands and the behaviour stay the package's and are imported from
it; the layer re-exports none of them. In the docs and the gallery they share one
section, **Special**.

**Files at the project root.** Code never targets `~/` (the project root): in a
project with `src/` it would land outside `src/`, where its own `@/` imports do not
look. The one exception is `~/public/` — static files a page fetches by URL, which
Vite and Next serve from the root's `public/` with or without `src/`. Dockable's
popout host page is one. The build refuses every other `~/` target and any `..`
in the path (`scripts/targets.ts`), and the smoke expects the file at the root in
all four scaffolds.

**A pinned range.** The packages are `0.x`, and `0.x` breaks between minors
(Dockable 0.2.0 renamed `enableClose` to `closable`). A bare name in an item's
`dependencies` installs whatever is newest, an API the item, its examples and its
docs were not written for. So an ecosystem package carries its range
(`@fragiola/dockable-react@^0.4.0`), and it is the range this registry builds and
tests against (`packages/registry/package.json`). The build refuses anything else
(`scripts/dependencies.ts`). The shadcn CLI always installs a dependency that has
a range, even when the project already declares it. That is how a user gets the
pinned version, and the smoke asserts that the CLI asks for exactly those ranges.

**Moving a range.** A new release of a package moves its item's range in one change:
the registry's, the examples' and the playground's manifests, the item's `dependencies`
(and any other item that names the package, as blocks do), the S8 exclusion to the new
exact versions (core and React), the lockfile, the docs page's range. The layer takes
what the release adds when it replaces layer code or answers a known gap, with the same
look, and an example shows each new behaviour a reader can try, driven by
`check:embeds`. Epic #232 moved the three older ones (`docs/port-report-epic-232.md`):
Dockable to `^0.4.0` (the active tabset's marker from the tab's own
`data-tabset-active`, one `renderSplitter` on `Root`, a border's popout trigger in
`Template.Simple`, `Dockable.TabRename` for F2), Splitter to `^0.2.0` (Enter toggles the
panel after a rule when the one before is not collapsible; nothing in the layer handles
Enter itself) and Tree to `^0.1.1` (a cascade check leaves disabled descendants as they
are). `tests/special.test.ts` reads each range from the registry's manifest.

**The rules every special item follows** (they generalize Dockable's Epic #66):

| # | Rule |
|---|---|
| S1 | One registry item per library, named after it (`dockable`, `splitter`, `tree`, `grid-layout`, `data-grid`, `dnd`, `query-builder`, `pivot-table`, `flow`, `event-calendar`, `gantt`), installed with `npx shadcn@latest add @fragiola/<name>`. No CLI of our own (§5). The one exception to the name: Calendar's item is `event-calendar`, since `calendar` is the date picker's item. |
| S2 | The item depends on the React adapter only, at a pinned range (above). The adapter re-exports the core. Model APIs are imported from the package and never re-exported by the item. |
| S3 | One export, a namespace named like the library (`Dockable`, `Splitter`, `Tree`, `GridLayout`, `DataGrid`, `Dnd`, `QueryBuilder`, `PivotTable`, `Flow`, `EventCalendar`, `Gantt` — the item's name, not the library's). Its styled parts mirror the adapter's namespace one-to-one and forward `render`, `ref`, handlers and the generic type, with a value or function `className`. Inside, the package's namespace is aliased (`Dockable as DockablePrimitive`). |
| S4 | One style family per library (`dock`, …): a shared `tv()` with zero variants and named members per part and state. State is styled from the library's own `data-*` vocabulary with Tailwind data-variants. Before writing a member, compare it with the closest existing family or component, then share the values or record why they differ. |
| S5 | No new tokens, roles or palettes, and no `!important`. Shape comes from Tailwind scales and the existing radius and control-height tokens, and every class follows the design axes (§4). Parts the engine positions get no geometry: the structural inline style wins. |
| S6 | Exactly one registry template, `<Name>.Template.Simple`, under the template rules (§3): no style of its own, no appearance props, one `className`, at most 7 flat props, behaviour props forwarded. Every other template is an example. |
| S7 | A docs page `special/<name>.mdx` with `<InstallCommand item="<name>" />`, a row in `special/overview.mdx`, public examples, and dev scenarios in `scenarios/special/` covering light/dark, a palette swap, density, `dir="rtl"` and the design axes. |
| S8 | A package younger than pnpm's minimum release age is excluded by exact version in `pnpm-workspace.yaml`, with the reason. The smoke declares the package in its scaffolds, because it runs offline. |

`tests/special.test.ts` holds all eleven items to the rules' mechanical pieces and their
families to one value per shared idea (§2, "One design across Special"): a new special
item joins its list, and the test fails until it has every piece. The Create page shows
all eleven in its band (`examples/react/src/create/preview/band/`), re-themed by every
design control, and `check:create` finds each one there.

### Blocks

A **block** is a whole screen made of registry items — a sign-in page, an app shell, a
dashboard — the way shadcn/ui ships `login-01` or `sidebar-07`. Fragiola groups them by
**scenario** rather than by surface: the screens of one flow live together (sign in, sign up,
verify, reset → Authentication), and the catalog reaches further into an app (shells,
dashboards, builders, data, communication, settings, onboarding, scheduling).

**Where readers see them.** On fragiola.com's **Blocks page** (`/ui/blocks/`, its Featured
five, and `/ui/blocks/<category>/`, a chip per category; www contract v1.9), each block in a live
preview at the width the reader picks, with its code as a file tree and its install command. The
export declares that page: `examples/shared/src/meta/blocks.ts` (pure data, beside `gallery.ts`) holds its title,
description, the ten categories in the chips' order and the featured blocks, which `site:export`
writes to `project.json` `blocks`, and the manifest gives every `level: "blocks"` example its
`block: { category, item }`: the category is the prefix of the block's id, checked against the
declaration, the item the id itself (`build-manifest.ts`). Blocks are not in the gallery and no
docs page has to embed them: the docs keep one page, `blocks/overview` (what a block is, what an
install writes, mounting it on Next and Vite, saving a builder's layout), which links `/blocks`
and every `/blocks/<category>#<block>`. `examples.json` keeps one `blocks` level.

**Where it lives and lands.** `registry/blocks/<name>/`: the entry `<name>.tsx`, its pieces in
`components/*.tsx`, its fixtures and request stand-ins in `data.ts`. The item is a
`registry:block` named `<category>-<nn>`; its `.tsx` files are `registry:component`, `data.ts`
`registry:lib`, each targeting `@components/blocks/<name>/<same path>`, so it installs to
`components/blocks/<name>/`. A block's files import one another through `#/blocks/<name>/…`,
which the build rewrites to `@/components/blocks/…` like every other alias. There is no
`app/…/page.tsx` target: the reader mounts the component in a route of their own, on Next or
Vite, so one item serves both.

**Shared, never per base.** A block imports only the registry's own components through `#/`,
which hand it the base, so it is the same file on every base, never under `registry/bases/`
and never primitives-backed.

**Shown whole.** A block's example (`examples/react/src/examples/<name>.tsx`) mounts it and
nothing else; the manifest shows the example and then every file of the block (and of the blocks
it depends on) under its installed path, entry first (contract §5.3 allows several files).
`check:embeds` renders every block at 375, 768 and 1280px and fails on a page that scrolls
sideways, an element outside the frame or a box that clips its content, and uses each block's
controls (B2). `scenarios/blocks/blocks-axes.tsx` shows every block under a palette swap, RTL
and the axes.

**The catalog.** 28 blocks in ten categories, one Blocks page chip each, featuring five
(`dashboard-01`, `builder-01`, `builder-03`, `scheduling-02`, `project-01`):
Authentication (`authentication-01`…`05`), Application shell (`application-shell-01`…`04`),
Dashboard (`dashboard-01`, `02`), Builders (`builder-01`…`04`), Data (`data-01`…`04`),
Projects (`project-01`, `02`), Communication (`communication-01`, `02`), Settings
(`settings-01`, `02`), Onboarding (`onboarding-01`) and Scheduling (`scheduling-01`, `02`).
Every special component is in at least one block (Epic #248): Grid Layout (`builder-01`,
`builder-02`), Splitter, Tree, Dockable (`builder-03`), Data Grid (`data-01`, `dashboard-01`),
Flow (`builder-04`), Query Builder (`data-03`), Pivot Table (`data-04`), Gantt (`project-01`),
DnD (`project-02`) and Event Calendar (`scheduling-02`).

**Their own width.** A block is mounted in whatever column the app gives it (a route, a shell's
inset, a docs frame), so its panes and columns follow its own box, not the window: container
queries (`@container` on the block, `@md:`…`@4xl:` inside) where it only reflows, and a
`ResizeObserver` hook in the block's own folder (`use-narrow.ts`, `use-wide.ts`) where panes
become one view at a time with a way back. The hook is copied per block rather than shared: a
block ships only its folder and the registry items it depends on, and a hook is not worth an
item. Only the floor's outer padding and the authentication pages, which are whole screens,
follow the viewport (`sm:`, `md:`). A drawer opens from a logical side: the inline end, resolved
from the direction (`data-01`), or the block axis (`up`, `application-shell-03`), never a fixed
`left` or `right` (the popup guard).

**The rules every block follows** (`tests/blocks.test.ts` holds what a test can):

| # | Rule |
|---|---|
| B1 | Composition only: registry components, families' members and layout utilities (flex, grid, gap, sizing). No new family, token, role or palette, no `!important`, nothing only `families/foundation.ts` may spell (`tests/foundation.test.ts`). A block that needs a missing family member adds the member, with its rule, to the family. |
| B2 | Functional with local state only: every control works (validation, toggles, steps, drag, selection) on in-file fixtures (`data.ts`); no network, no persistence, no router (links point at anchors, requests are stand-ins in `data.ts`). A submit ends in a visible state: a toast or a view of its own. |
| B3 | Responsive at 375, 768 and 1280px, logical inline properties (RTL), every design axis respected; works in light and dark and under a palette swap. A block that cannot fit 375px stacks its panes and says so in its example's description. |
| B4 | Accessible: landmarks (a named form, an `aside`), labelled fields, headings in order (the block's title is the page's `h1`), keyboard reachable, the focus moved to what changed, WCAG AA text (`text-palette-accent/85` for secondary text). |
| B5 | `registryDependencies` list every `#/` import (the bases guard) and every palette class; a block may depend on another block (`dashboard-01` → `application-shell-01`); npm dependencies only those the registry already has (`lucide-react`, the pinned ecosystem ranges through their special items). |
| B6 | One export per block, a component named after the item in PascalCase (`Authentication01`), whose one prop is `className`, the palette channel (on the block's root; a sidebar shell puts it on its inset, the page's floor, so the sidebar keeps `palette-raised`); English copy; icons from lucide. |

The guard (`scripts/blocks.ts`) refuses a block file that imports a base library or Fragiola
Primitives, a base's copy of one, a listed one, a relative import, an entry with another export
or name, and an item whose type, file types, folder or targets differ from the above.

---

## 6. What is not settled

**~38 components remain unconverted.** The initial port (Epic #7) covered nine
components across four style families (popup, menu, field, choice) plus the
chart wrapper. Epic #16 extended the surface with overlay and disclosure:
clickable (the button surface), layer (backdrop + panel, shared by dialog,
alert-dialog and drawer), popup.tooltip (a second popup member), disclosure
(expand/collapse, shared by accordion and collapsible), plus badge and
breadcrumb. The contract held across all of it; see `docs/port-report.md`
and `docs/port-report-epic-16.md` for the full records. Known risks
in the remaining surface:

- **Secondary text.** `muted-foreground` is shadcn's most-used token (44 occurrences)
  and maps to a role Fragiola deliberately lacks. Settled value:
  `text-palette-accent/85`. The architecture initially proposed `accent/70`, but
  OKLCH→WCAG measurement showed 70% fails AA (4.5:1) even on neutral surfaces
  (surface/light/base = 2.85:1). At 85%, `accent` clears AA on every neutral surface
  (surface + raised, base + soft) in both themes. Secondary text appears only on
  neutral backgrounds; chromatic palettes use `contrast` for their text.
  **Standardized** — including
  the placeholder, which used a different value in the POC. The contrast guard in
  `packages/registry/tests/palette-contract.test.ts` asserts accent@85% ≥ 4.5:1 over base and soft
  for every surface-tier palette, in both themes.
- **`sidebar`** — settled in Epic #60. Upstream carries 8 `--sidebar-*` tokens; here it
  maps to the existing `palette-raised`, which is what shadcn's `--sidebar` is in both
  themes. No palette was added: the number of palettes is free, but a palette that
  duplicates another is not a new one. Its palette swaps are surface-tier only, for
  the reason above: its items' resting text is secondary text. See
  `docs/port-report-epic-60.md`.
- **`calendar`** has ~9 states per cell, but they are *state*, already covered.
- **`command`** — settled in Epic #166: Fragiola Primitives' Command marks its highlighted
  action `data-highlighted`, which the `highlighted` variant already reads, so its rows are
  `menu.item` with no new vocabulary. A standing Listbox, whose options take the DOM focus, is
  the other case: its rows are the `menu` family's `option` member (`selected` with a check,
  `hoverRow`, the ring inside), never lit by focus alone. The virtual lists (Select, Combobox,
  Autocomplete, Listbox and Command over thousands of items) are primitives-backed twins:
  Fragiola Primitives' component on every base, dressed part for part like the base's own
  (`tests/virtual.test.ts`).
- **`dockable`** — settled in Epic #66, the first special component (§5): the `dock`
  family, the styled parts, `Template.Simple`, no token and no palette added. One
  limit is open: the overflow menu is a `DropdownMenu`, whose popup portals into the
  main document, so inside a popout window it would open in the other window. A
  window's tab strip keeps every tab and scrolls instead. Restoring the menu there
  needs a portal `container` on the `menu` family's Content — a public API change,
  not taken. See `docs/port-report-epic-66.md`.
- **`splitter`** — settled in Epic #88, the second special component: the `split`
  family, the styled parts plus a `Grip`, `Template.Simple` with two props, no token and
  no palette added (the family declares none, see §2). The S1–S8 rules held unchanged.
  One limit is the package's: a group has no size of its own, so a nested group needs
  `h-full` from its consumer, Template.Simple's included. See
  `docs/port-report-epic-88.md`.
- **`tree`** — settled in Epic #91, the third special component: the `tree` family, the
  package's parts plus Label, Checkbox, Rename, Loading, LoadError, Retry and Empty,
  `Tree.Template.Simple` with four props, no token and no palette added. The S1–S8 rules
  held unchanged. One limit is the package's: the drop indicator is placed in pixels
  (`dragAndDrop({ indentation, indicatorInset })`), so under another density its line
  drifts from the rows by a few pixels per level; S5 keeps the family from moving it. See
  `docs/port-report-epic-91.md`.
- **`grid-layout`** — settled in Epic #94, the fourth special component: the `tile`
  family, the package's parts plus a card's Header, Title and Content,
  `GridLayout.Template.Simple` with four props, no token and no palette added. The S1–S8
  rules held unchanged. One limit is the package's: the row height, the gap and the
  padding are pixel options (`rowHeight`, `gap`, `padding`), so the grid's rhythm does
  not follow the density while the cards' insides do. See `docs/port-report-epic-94.md`.
- **`data-grid`** — settled in Epic #98, the fifth special component: the `sheet`
  family, the package's parts plus a header cell's Label and Title, a piece per common
  feature (sorting, column resizing, column pinning, row selection, filtering, editing,
  pagination), `DataGrid.Template.Simple` with five props, no token and no palette
  added. The S1–S8 rules held unchanged. The rows' heights are the engine's, and the
  styled Root sets them from the spacing scale it measures, so density keeps
  virtualization exact; column widths stay pixel options and do not follow the density.
  The advanced features (ranges, fill, clipboard, grouping, master-detail, reordering,
  summary rows, spans) have no piece yet. See `docs/port-report-epic-98.md`.
- **`dnd`** — settled in Epic #201, the sixth special component: the `drag` family, the
  package's Draggable, Droppable, Sortable, SortableGroup, Swappable, DragHandle and
  DragOverlay, each imported from its own entry, plus a List and an Item,
  `Dnd.Template.Simple` (a sortable list) with seven props, no token and no palette
  added. The S1–S8 rules held unchanged; S3's "forward the generic type" has nothing to
  forward (the package's wrappers take none). Its wrappers render no element, so the
  layer's classes land on the element they wrap and its parts set no `data-slot` (it
  would replace the element's own). The package's limits: `DragHandle` and `DragOverlay`
  pass no prop but their own on to the element, so the layer's grip and overlay box carry
  their name and slot only when it draws them; a palette on a drop target's child and the
  refused drop's danger meet on one element without `cn` (the layer reads the palette on
  `Droppable`'s `className`); the keyboard step and the activation distance are pixels; the
  overlay, portalled into the body, is out of a subtree's palette and axes. See
  `docs/port-report-epic-201.md`.
- **`query-builder`** — settled in Epic #204, the seventh special component: the `query`
  family, the package's Root, Group, Rules, Rule, Combinator, Not, Handle and Empty plus
  the `/drag-and-drop` entry's DropIndicator, the layer's Header, Actions and
  CombinatorControl, the controls the package leaves to the app (FieldSelect,
  OperatorSelect, ValueSourceSelect, Value, AddRule, AddGroup, Clone, Remove) composed
  from registry items over the package's part hooks, and `QueryBuilder.Template.Simple`
  with four props (`fields`, `defaultQuery`, `onQueryChange`, `className`; a `model` of
  the app's own is forwarded), no token and no palette added. The S1–S8 rules held
  unchanged. The package's limits: the model exposes no read of the field configs or
  their labels, so the controls and the template take the `fields` as a prop to name
  them; the package's Combinator is a cycle button only, so the layer adds a
  SegmentedControl for the template; no element says the builder drags, so the layer's
  Root marks `data-draggable`; the drag threshold is in pixels (the fifth package). See
  `docs/port-report-epic-204.md`.
- **`pivot-table`** — settled in Epic #207, the eighth special component: the `pivot`
  family, the package's Root, Areas, Area, Field, Value, Table, Head, Cols, Rows, Row,
  Corner, HeaderCell, Body and Cell plus the `/drag-and-drop` entry's DropIndicator and
  DragPreview, the layer's Frame, Zone, AreaLabel, AreaEmpty, FieldLabel and HeaderLabel,
  the controls the package leaves to the app (Toggle, FieldFilter, ValueMenu) composed
  from registry items over its part hooks, and `PivotTable.Template.Simple` with six props
  (`records`, `fields`, `defaultConfig`, `onConfigChange`, `aria-label`, `className`; a
  `model`, `features` — `dragAndDrop()` unless given — and the rest forwarded), no token
  and no palette added. The S1–S8 rules held unchanged; the virtualization entry has no
  part to style (Rows and Row render its window). The package's limits: the model keeps no
  label, so the controls and the template take the `fields` with their labels; no part
  carries a compact row header's indentation, so the styled HeaderCell sets
  `--pivot-depth` from its state; the element that scrolls a virtual window is the root
  unless `scrollElement` is given a function (the layer's Frame takes a ref, so the app
  wires it); the estimates, the overscan and the drag threshold are pixels; the drop
  indicator and the drag preview are placed by the package from rects measured at the
  drag's start. See `docs/port-report-epic-207.md`.
- **`flow`** — settled in Epic #211, the ninth special component: the `graph` family, the
  package's Root, Viewport, Background, Nodes, Node, Handle, Edges, Edge, EdgePath,
  EdgeLabel, ConnectionLine, ReconnectAnchor, Controls, ZoomIn, ZoomOut, FitView,
  ToggleInteractive, NodeToolbar, EdgeToolbar, SelectionBox and NodesSelection plus the
  `/minimap` entry's MiniMap, MiniMapNode and MiniMapMask and the `/resize` entry's
  NodeResizer and ResizeHandle, each imported from its own entry, the layer's EdgeHit,
  Group, GroupLabel and Panel, the controls composed from Clickable and Button Group, and
  `Flow.Template.Simple` with seven props (`defaultNodes`, `defaultEdges`, `renderNode`,
  `controls`, `minimap`, `aria-label`, `className`; a `model`, `features` — selection, drag,
  connection, reconnection, sub-flows, the keyboard and the minimap unless given — and the
  rest forwarded), no token and no palette added. The S1–S8 rules held unchanged; the
  selection, drag, connection, reconnection, sub-flows and keyboard entries have no part to
  style (their states are the core parts' attributes). The package's limits: no element
  marks a sub-flow's parent, so the layer adds a Group for the app to pick; an edge is hit
  on its visible stroke only, so the layer's Edge draws a wide transparent EdgeHit under its
  path; which handles a connection could end at depends on its mode and start, which no
  attribute says, so they are not marked before the pointer reaches one; an animated
  edge's moving dash needs a keyframe the theme does not ship, so it is dashed and still;
  the canvas is in flow units (the background's gap and size, the step of the keyboard)
  and the minimap's size is pixels, so density does not reach them. See
  `docs/port-report-epic-211.md`.
- **`event-calendar`** — settled in Epic #215, the tenth special component: the item
  `event-calendar` and the namespace `EventCalendar` (the registry's `calendar` is the date
  picker's), the `schedule` family, the package's 32 core parts plus the `/selection`
  entry's Selection, the `/drag-and-drop` entry's DragPreview, the `/resize` entry's
  ResizeHandle, the `/now-indicator` entry's NowIndicator and the `/constraints` entry's
  BusinessHours, each imported from its own entry; the controls composed from Clickable,
  Button Group and Segmented Control (the ViewSwitch); the layer's Toolbar, Title,
  DayHeader, DayNumber, EventTitle, EventTime, AllDayLabel, Body, ListHeading, Empty,
  MorePopover (the registry's Popover) and Loading (its Spinner); and
  `EventCalendar.Template.Simple` with one prop of its own (`views`; the features fixed to
  selection, drag and drop, resize and the now indicator, `dayMaxEvents: 2` unless given,
  the rest forwarded to the Root), no token and no palette added. The S1–S8 rules held
  unchanged; the external-drop, recurrence and event-sources entries have no part to style.
  The package's limits: a refused drop (outside the constraints or `validRange`) shows no
  preview, so there is nothing to style; no attribute marks a recurring occurrence, an
  event source loading, a drag preview from outside or a selection being drawn (the layer
  reads the last two from the parts' state, the first two from `model.is`); the now
  indicator and the business hours leave their inline extent to the app; the `auto` day
  measure keeps a lane for "+N more" even when it sits in the day's header. See
  `docs/port-report-epic-215.md`.
- **`gantt`** — settled in Epic #219, the eleventh special component: the item `gantt`
  and the namespace `Gantt`, the `timeline` family, the package's 13 core parts plus the
  `/drag` entry's ResizeHandle, ProgressHandle and DragPreview, the `/linking` entry's
  LinkHandle and LinkPreview, the `/baselines` entry's Baseline and the `/reorder` entry's
  DropIndicator, each imported from its own entry; the layer's ListHeader, ListSpacer and
  TaskName, and the ZoomControl of `/zoom` (Button Group and Clickable, from the model's
  commands); and `Gantt.Template.Simple` with three props of their own (`listLabel`,
  `taskName`, `onDocumentChange`; the features fixed to selection, drag and linking, the
  rest forwarded to the Root), no token and no palette added. The S1–S8 rules held
  unchanged; the selection, zoom, working-time, scheduling and critical-path entries have
  no part to style (their states are the core parts' attributes). The styled Root keeps
  the model's row height on the spacing scale (`settings.set`, only while the document
  leaves it to the chart) and renders its children after that first measure. The
  package's limits: a link's path is memoised on its two bars, not on the row height, so a
  density changed on a mounted chart leaves the drawn links at the old height until their
  tasks change; a press on the Progress is not the bar's (the engine takes the closest
  part), so the family makes the progress transparent to the pointer; non-working time is
  marked on the scale's cells only, so the timeline under them is not striped. See
  `docs/port-report-epic-219.md`.

- **The visual language** — settled in Epic #107: one answer per visual question
  (`visual-language.md`), held by the `foundation` family that every family composes,
  with a guard test. A neutral action palette joins the set. See
  `docs/port-report-epic-107.md`.

- **The Create page** — settled in Epic #117: the theme builder as a full page at
  fragiola.com/ui/create/ (www contract v1.6), two pages of the embed app with the preview
  in its own document so a design never reaches the customizer. See
  `docs/port-report-epic-117.md`.

**There is no automated visual testing, and that is the largest gap.** The dominant
failure mode in the POC was silent: a class that does not exist produces no build
error, no type error, no crash — it simply does nothing, and type-check and lint both
pass. Three cheap tests close most of it:

1. **Class compilation** — extract every utility used in source, compile the
   stylesheet, assert each generates CSS.
2. **Palette contract** — assert every palette declares all six roles, no
   `!important`, and that the five lists (directory, globals.css, cn.ts, compile
   fixture, registry.json) agree.
3. **Contrast guard** — assert `contrast`/`base` ≥ 4.5:1 for every palette in both
   themes, and accent@85% over base and soft ≥ 4.5:1 for every surface-tier palette.

Screenshot diffing covers the rest, and gets cheaper the earlier it lands.
