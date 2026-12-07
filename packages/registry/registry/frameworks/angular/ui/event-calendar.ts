import {
    EventCalendarNext,
    EventCalendarPrevious,
    EventCalendarTitle,
    EventCalendarToday,
    EventCalendarToolbar,
    EventCalendarViewButton,
    EventCalendarViewSwitch,
} from "#/ui/event-calendar/controls";
import { EventCalendarBusinessHours } from "#/ui/event-calendar/features/constraints";
import { EventCalendarDragPreview } from "#/ui/event-calendar/features/drag-and-drop";
import { EventCalendarLoading } from "#/ui/event-calendar/features/event-sources";
import { EventCalendarNowIndicator } from "#/ui/event-calendar/features/now-indicator";
import { EventCalendarResizeHandle } from "#/ui/event-calendar/features/resize";
import { EventCalendarSelection } from "#/ui/event-calendar/features/selection";
import {
    EventCalendarAllDayLabel,
    EventCalendarBody,
    EventCalendarDayHeader,
    EventCalendarDayNumber,
    EventCalendarEmpty,
    EventCalendarEventTime,
    EventCalendarEventTitle,
    EventCalendarListHeading,
    EventCalendarMorePopover,
} from "#/ui/event-calendar/layout";
import {
    EventCalendarAllDayRow,
    EventCalendarColumn,
    EventCalendarColumnEvents,
    EventCalendarColumnHeader,
    EventCalendarColumnHeaders,
    EventCalendarColumns,
    EventCalendarDay,
    EventCalendarDayEvents,
    EventCalendarDayGrid,
    EventCalendarDays,
    EventCalendarList,
    EventCalendarListDay,
    EventCalendarListDays,
    EventCalendarListEvent,
    EventCalendarMore,
    EventCalendarRoot,
    EventCalendarScroller,
    EventCalendarSegment,
    EventCalendarSlot,
    EventCalendarSlotLabel,
    EventCalendarSlotRow,
    EventCalendarSlotRows,
    EventCalendarSlots,
    EventCalendarTimeEvent,
    EventCalendarTimeGrid,
    EventCalendarWeek,
    EventCalendarWeekNumber,
    EventCalendarWeeks,
} from "#/ui/event-calendar/parts";
import { EventCalendarTemplateSimple } from "#/ui/event-calendar/templates";

// Event Calendar — an accessible event calendar (month, week, day, n-day
// and list views; selecting a range, moving and resizing events by pointer
// and keyboard, events dropped from outside, the current time, business
// hours, recurring events, time zones, events from a server) from
// @fragiola/calendar-angular, styled by the `schedule` family, in Angular
// (React's: ui/event-calendar.tsx). A special component: a styled layer
// over a published package, installed with one command. Named
// `event-calendar`, since `calendar` is the date picker's grid.
//
// One export, `EVENT_CALENDAR`, for a component's `imports`: the package's
// parts under the same names (Root, Previous, Next, Today, ViewButton,
// DayGrid, ColumnHeaders, ColumnHeader, Weeks, Week, WeekNumber, Days, Day,
// DayEvents, Segment, More, TimeGrid, AllDayRow, Scroller, SlotRows,
// SlotRow, SlotLabel, Slots, Slot, Columns, Column, ColumnEvents,
// TimeEvent, List, ListDays, ListDay, ListEvent) and its feature entries'
// (Selection from `/selection`, DragPreview from `/drag-and-drop`,
// ResizeHandle from `/resize`, NowIndicator from `/now-indicator`,
// BusinessHours from `/constraints`), each wearing its `schedule` member,
// plus the pieces the package leaves to the app: the Toolbar, the view's
// Title and the ViewSwitch (the registry's Segmented Control), a day's
// DayHeader and DayNumber, an event's EventTitle and EventTime, the
// AllDayLabel, the Body of the slot rows and the columns, a list day's
// ListHeading, an Empty list, a MorePopover (the registry's Popover) and
// the Loading of event sources (the registry's Spinner). The navigation is
// the registry's Clickable. Each is a directive or component named
// `EventCalendar<Member>` (`[fuiEventCalendarDay]`), Angular having one
// flat selector scope. The model, the features and the injection functions
// are the package's:
//
//   import { createCalendarModel, injectCalendar } from "@fragiola/calendar-angular";
//   import { selection } from "@fragiola/calendar-angular/selection";
//   import { dragAndDrop } from "@fragiola/calendar-angular/drag-and-drop";
//   import { resize } from "@fragiola/calendar-angular/resize";
//
// The external drop, recurrence and event sources entries add no part:
// an event from outside previews through DragPreview, a recurring event's
// occurrences are events, and a source's loading is the model's (Loading
// shows it).
//
// An event takes the palette the app gives it, per event: a palette class
// from its part's `class` function (`[class]="palette"`, `palette =
// (state) => paletteOf(state.calendarId)`), never a colour.
//
// EventCalendarTemplateSimple renders a whole calendar from its events;
// the parts are there for the calendar that outgrows it.
//
// See the parts for what each one adds, and families/schedule.ts for why
// it looks the way it does.

export const EVENT_CALENDAR = [
    EventCalendarTemplateSimple,
    EventCalendarRoot,
    EventCalendarPrevious,
    EventCalendarNext,
    EventCalendarToday,
    EventCalendarViewButton,
    EventCalendarDayGrid,
    EventCalendarColumnHeaders,
    EventCalendarColumnHeader,
    EventCalendarWeeks,
    EventCalendarWeek,
    EventCalendarWeekNumber,
    EventCalendarDays,
    EventCalendarDay,
    EventCalendarDayEvents,
    EventCalendarSegment,
    EventCalendarMore,
    EventCalendarTimeGrid,
    EventCalendarAllDayRow,
    EventCalendarScroller,
    EventCalendarSlotRows,
    EventCalendarSlotRow,
    EventCalendarSlotLabel,
    EventCalendarSlots,
    EventCalendarSlot,
    EventCalendarColumns,
    EventCalendarColumn,
    EventCalendarColumnEvents,
    EventCalendarTimeEvent,
    EventCalendarList,
    EventCalendarListDays,
    EventCalendarListDay,
    EventCalendarListEvent,
    EventCalendarSelection,
    EventCalendarDragPreview,
    EventCalendarResizeHandle,
    EventCalendarNowIndicator,
    EventCalendarBusinessHours,
    EventCalendarToolbar,
    EventCalendarTitle,
    EventCalendarViewSwitch,
    EventCalendarDayHeader,
    EventCalendarDayNumber,
    EventCalendarEventTitle,
    EventCalendarEventTime,
    EventCalendarAllDayLabel,
    EventCalendarBody,
    EventCalendarListHeading,
    EventCalendarEmpty,
    EventCalendarMorePopover,
    EventCalendarLoading,
] as const;
