# Port Report — Epic #215: Event Calendar, the Tenth Special Component

## Summary

Three issues, one Epic: Calendar (`@fragiola/calendar-react`, published at 0.1.0) arrives
in the registry as the tenth **styled layer over a published package**, under the special
component rules S1–S8. None of them had to change; S1 and S3 gained the one naming
exception (the item is `event-calendar` and the namespace `EventCalendar`, since the
registry's `calendar` is the date picker's, which stays untouched).

1. **Issue #212**: the `schedule` family, the styled core parts (the package's 32 parts:
   `Root`, the month's `DayGrid`, `ColumnHeaders`, `ColumnHeader`, `Weeks`, `Week`,
   `WeekNumber`, `Days`, `Day`, `DayEvents`, `Segment`, `More`, the time grid's
   `TimeGrid`, `AllDayRow`, `Scroller`, `SlotRows`, `SlotRow`, `SlotLabel`, `Slots`,
   `Slot`, `Columns`, `Column`, `ColumnEvents`, `TimeEvent`, the list's `List`,
   `ListDays`, `ListDay`, `ListEvent`, and the navigation's `Previous`, `Next`, `Today`,
   `ViewButton`), the layer's pieces, the controls composed from Clickable, Button Group and
   Segmented Control, the `event-calendar` item pinned to `^0.1.0` on every base, the
   release-age exclusion for the package and its core at 0.1.0, and
   `tests/schedule.test.ts`.
2. **Issue #213**: the feature pieces — `/selection`'s `Selection`, `/drag-and-drop`'s
   `DragPreview`, `/resize`'s `ResizeHandle`, `/now-indicator`'s `NowIndicator` and
   `/constraints`' `BusinessHours`, each in `ui/event-calendar/features/` importing only
   its own entry — plus `Loading` for `/event-sources`, and the members for every feature
   state. External drop, recurrence and event sources add no part.
3. **Issue #214**: `EventCalendar.Template.Simple`, seven public examples
   (`event-calendar`, `event-calendar-month`, `event-calendar-week`,
   `event-calendar-list`, `event-calendar-recurring`, `event-calendar-external-drop`,
   `event-calendar-time-zones`) each driven by `check:embeds`, three scenarios
   (`event-calendar-template-simple`, `event-calendar-parts`, `event-calendar-matrix`), the
   docs page, the Special overview row and sidebar entry, the architecture update and this
   report.

## Baseline vs result

| | the package | Fragiola |
|---|---|---|
| Styled layer | none: `data-calendar-part` and `data-*` state on every element | 1 family: `schedule.ts`, 45 `tv()` |
| Navigation | buttons that render only their children | outline Clickables with chevrons and names, ghost view buttons, a Segmented Control over the views |
| Pieces of the app's | — | `Toolbar`, `Title`, `ViewSwitch`, `DayHeader`, `DayNumber`, `EventTitle`, `EventTime`, `AllDayLabel`, `Body`, `ListHeading`, `Empty`, `MorePopover`, `Loading` |
| Features | entries, five of them with a part | one file per entry, each importing only it |
| Geometry | CSS variables it reads (`--calendar-lane-size`, `--calendar-day-gap`, `--calendar-row-inset`) | set from the spacing scale, so density reaches them |
| Shape tokens | — | 0: the spacing scale, `rounded-md`, the six roles, the axes |
| Words | none | English defaults: "Today", "Previous", "Next", the views, "All day", "+N more", "No events" |

## Reuse (S4)

| Value | Shared with | Note |
|---|---|---|
| `foundation.panel`, `line` rules, a `soft` header | `sheet` | the grid's frame; pinned by a test |
| `foundation.current` on the number, `foundation.disabled` | `calendar` (the date grids) | today and a day outside `validRange`; pinned by a test |
| `foundation.selected`, `foundation.hoverRow`, `foundation.focusInset` | `sheet`, `menu` | a selected day or slot, a hovered slot, a focused cell or event |
| the Badge's soft (`soft` behind `accent`, `text-xs`) | `chip`, Badge | an event; pinned by a test |
| `shadow-lg` while held | `tile.item` | a moved event |
| a dashed `ring` box over a `ring/15` fill | `tile.placeholder` | the drag preview; solid from outside, as Grid Layout's drop |
| a solid 1px `ring` box | `graph.selectionBox` | the selection; dashed while drawn |
| Clickable (outline, ghost), Button Group, Segmented Control, Popover, Spinner | the registry items | the navigation, the view switch, "+N more", the loading state |

**Not shared, and why:**

- **A day outside the month is not disabled.** The date picker disables it; here it holds
  events and takes drops, so only its number turns secondary.
- **The `handle` family for resize grips.** Its mark lines up with a bar's
  `data-orientation` and `data-side`; an event's handle carries only `data-edge`. A timed
  event's end shows a short grip in `accent` while hovered; a segment's edges only the
  cursor.
- **A solid event.** A solid chip uses the palette's `base` as its fill, which in the
  neutral palette is the surface itself: an event without a palette would vanish. Events
  are always the soft chip, and a timed event adds a 1px `base` ring so overlapping events
  stay apart.

## Package limits

Recorded as the package's, never patched from here (`../calendar` is untouched):

- **A refused drop shows no preview.** Outside the constraints or `validRange` the engine
  hides the preview; there is nothing to style as refused.
- **No attribute marks a recurring occurrence.** The recurring example asks the model
  (`is("event-recurring")`) and adds an icon.
- **An event source loading is model state only.** `Loading` subscribes to the model and
  reads `is("event-source-loading")`.
- **A drag preview from outside and a selection being drawn are not attributes.** The
  parts read them from their state (`preview.kind`, `pending`) and add the `external` and
  `pending` members.
- **The now indicator and the business hours leave their inline extent to the app.** The
  family sets `inset-x-0` on them.
- **The `auto` day measure keeps a lane for "+N more"** even when More sits in the day's
  header; with the default lane (`--spacing(5)`) a month still shows its events.

## Decisions

- **Item `event-calendar`, namespace `EventCalendar`, family `schedule`**, as the Epic set.
- **Files**: the core parts in `ui/event-calendar/parts.tsx`, the navigation and the
  toolbar in `controls.tsx`, the layer's pieces in `layout.tsx`, the feature parts in
  `features/` (one per entry), the template in `templates/`.
- **The layer's pieces**: Toolbar, Title (a polite live region), ViewSwitch (Segmented
  Control running `view.set`), DayHeader, DayNumber, EventTitle, EventTime, AllDayLabel,
  Body, ListHeading, Empty, MorePopover (Popover) and Loading (Spinner).
- **Template.Simple's one prop** (`views`): the features are fixed (selection, drag and
  drop, resize, the now indicator; `model` and `features` are not forwarded), no
  appearance props (an event's palette is a copy's), `dayMaxEvents: 2` unless given, the
  rest forwarded to the Root.
- **A default height** (`h-160`) on the root, so a month shows before the app sizes it.
- **The lane is `--spacing(5)`**, small enough that `auto` leaves room for events after
  the lane it keeps for "+N more".
- **`scrollbar-gutter: stable`** on the header and all-day rows, so their columns line up
  with the scrolled slots.

## Verification

- `pnpm check`, `pnpm typecheck` (both bases), `pnpm test` and `pnpm build`.
- `pnpm registry:build` and `pnpm registry:smoke`: `event-calendar.json` and
  `base/event-calendar.json` depend on exactly `@fragiola/calendar-react@^0.1.0`; the
  scaffolds install it on both bases.
- Every `schedule` class compiled once against the registry's stylesheet: each produced its
  rule (the group markers and `palette-danger` excepted, which are not utilities).
- `pnpm --filter examples-react check:embeds` on both bases, with screenshots of every
  example in both themes; the scenarios looked at in both themes.
- `pnpm site:export --base /ui --out <dir>`.

## Follow-ups

- The Create page's special band (Epic #222).
- Attributes in the package for a recurring occurrence, a loading source, an external
  preview and a pending selection, and a refused-drop preview, if it ever ships them.
