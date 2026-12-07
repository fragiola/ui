import { NgTemplateOutlet } from "@angular/common";
import {
    Component,
    computed,
    contentChild,
    DestroyRef,
    Directive,
    inject,
    input,
    output,
    type Signal,
    TemplateRef,
} from "@angular/core";
import {
    CalendarAllDayRowDirective as AllDayRowPrimitive,
    type AllDayRowState,
    type CalendarEngineEventOf,
    CalendarColumnEventsItemDirective as ColumnEventsItemPrimitive,
    CalendarColumnEventsDirective as ColumnEventsPrimitive,
    type ColumnEventsState,
    CalendarColumnHeaderDirective as ColumnHeaderPrimitive,
    type ColumnHeaderState,
    CalendarColumnHeadersItemDirective as ColumnHeadersItemPrimitive,
    CalendarColumnHeadersDirective as ColumnHeadersPrimitive,
    type ColumnHeadersState,
    CalendarColumnDirective as ColumnPrimitive,
    type ColumnState,
    CalendarColumnsItemDirective as ColumnsItemPrimitive,
    CalendarColumnsDirective as ColumnsPrimitive,
    type ColumnsState,
    CalendarDayEventsItemDirective as DayEventsItemPrimitive,
    CalendarDayEventsDirective as DayEventsPrimitive,
    type DayEventsState,
    CalendarDayGridDirective as DayGridPrimitive,
    type DayGridState,
    CalendarDayDirective as DayPrimitive,
    type DayState,
    type DaysContext,
    CalendarDaysDirective as DaysPrimitive,
    CalendarListDayItemDirective as ListDayItemPrimitive,
    CalendarListDayDirective as ListDayPrimitive,
    type ListDayState,
    type ListDaysContext,
    CalendarListDaysDirective as ListDaysPrimitive,
    CalendarListEventDirective as ListEventPrimitive,
    type ListEventState,
    CalendarListDirective as ListPrimitive,
    type ListState,
    CalendarMoreDirective as MorePrimitive,
    type MoreState,
    CalendarRootDirective as RootPrimitive,
    type RootState,
    CalendarScrollerDirective as ScrollerPrimitive,
    type ScrollerState,
    CalendarSegmentDirective as SegmentPrimitive,
    type SegmentState,
    CalendarSlotLabelDirective as SlotLabelPrimitive,
    type SlotLabelState,
    CalendarSlotDirective as SlotPrimitive,
    CalendarSlotRowDirective as SlotRowPrimitive,
    type SlotRowState,
    type SlotRowsContext,
    CalendarSlotRowsDirective as SlotRowsPrimitive,
    type SlotState,
    type SlotsContext,
    CalendarSlotsDirective as SlotsPrimitive,
    CalendarTimeEventDirective as TimeEventPrimitive,
    type TimeEventState,
    CalendarTimeGridDirective as TimeGridPrimitive,
    type TimeGridState,
    CalendarWeekNumberDirective as WeekNumberPrimitive,
    type WeekNumberState,
    CalendarWeekDirective as WeekPrimitive,
    type WeekState,
    type WeeksContext,
    CalendarWeeksDirective as WeeksPrimitive,
} from "@fragiola/calendar-angular";
import { schedule } from "#/families/schedule";
import { cn } from "#/lib/cn";

// The event calendar's parts, styled, in Angular (React's:
// ui/event-calendar/parts.tsx). The model, the commands, the engine (the
// roving focus, the pointer and keyboard gestures, the measuring) and the
// features (selection, drag and drop, resize, external drop, the now
// indicator, constraints, recurrence, event sources) come from
// @fragiola/calendar-angular; appearance comes from the `schedule` family.
// Each part is a directive on the consumer's own element composing the
// package's directive of the same name (`hostDirectives`), and only adds
// its member's classes; the package's inputs take React's prop names
// (`[day]`, `[segment]`, `[column]`…). `class` stays a value or a function
// of the part's state (an event's palette, per event: `[class]="palette"`
// with `palette = (state) => paletteOf(state.calendarId)`), and
// `#x="fuiEventCalendarX"` gives the part's `state()`.
//
// React's children functions are Angular templates:
//
// - the parts that render no element (Weeks, Days, SlotRows, Slots,
//   ListDays) are directives on the consumer's `<ng-template>`, one view per
//   entity (`<ng-template fuiEventCalendarDays let-day>`);
// - the parts that render an element per entity inside theirs
//   (ColumnHeaders, DayEvents, Columns, ColumnEvents, ListDay) render the
//   consumer's `<ng-template let-…>` once per entity, the package's own
//   idiom (its `…Item` template) underneath;
// - a part shown only in some states (More) renders its element itself,
//   from the package's structural directive.
//
//   <div fuiEventCalendarRoot [defaultEvents]="events" defaultView="month">
//     <div fuiEventCalendarDayGrid aria-label="Month">
//       <div fuiEventCalendarColumnHeaders>
//         <ng-template let-date><div fuiEventCalendarColumnHeader [date]="date">…</div></ng-template>
//       </div>
//       <ng-template fuiEventCalendarWeeks let-week>
//         <div fuiEventCalendarWeek [week]="week">
//           <ng-template fuiEventCalendarDays let-day>
//             <div fuiEventCalendarDay [day]="day">
//               <div fuiEventCalendarDayEvents>
//                 <ng-template let-segment>
//                   <div fuiEventCalendarSegment [segment]="segment" [class]="palette">…</div>
//                 </ng-template>
//               </div>
//             </div>
//           </ng-template>
//         </div>
//       </ng-template>
//     </div>
//   </div>
//
// The package writes no text, and neither do these parts: a title, a date
// or a count is data the app renders (the layer's pieces in ./layout.ts
// help). The navigation is in ./controls.ts, the features' parts in
// ./features.
//
// The model API (createCalendarModel, createCalendarRef, the features, the
// injection functions, the date helpers, the types) is not re-exported: it
// is imported from the package, the single source for it.

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** A part's `class`: a value, or a function of the part's state. */
type ClassName<State> = ClassValue | ((state: State) => ClassValue);

/**
 * The member's classes in front of the consumer's, which may be a function
 * of the part's state (read once the part has one): cn lets the
 * consumer's win (a palette class the app gives an event replaces none of
 * the member's).
 */
function withClass<State>(
    base: string,
    className: ClassName<State>,
    state: State | undefined,
): string {
    if (typeof className === "function") {
        return cn(base, state === undefined ? undefined : className(state));
    }
    return cn(base, className);
}

/** A part on an element: its member's classes and the consumer's `class`. */
@Directive()
abstract class EventCalendarPart<State> {
    readonly userClass = input<ClassName<State>>("", { alias: "class" });
    /** what the part shows, from the package's directive */
    abstract readonly state: Signal<State | undefined>;
    protected abstract readonly base: string;
    protected readonly classes = computed(() =>
        withClass(this.base, this.userClass(), this.state()),
    );
}

/**
 * The calendar: owns the model (unless given `[model]`) and the engine, and
 * fills the box it is given (a default height until the app gives one).
 * Put the toolbar and the view's grid inside. Every input and output of the
 * package's root is forwarded (`[(events)]`, `[(view)]`, `[(date)]`,
 * `settings`, `features`, `calendarRef`, `(eventClick)`, …), and the
 * features' events React's Root takes are its outputs too: `(rangeSelect)`
 * (`selection()`), `(eventDrop)` (`dragAndDrop()`, `resize()`) and
 * `(externalDrop)` (`externalDrop()`).
 */
@Directive({
    selector: "[fuiEventCalendarRoot]",
    exportAs: "fuiEventCalendarRoot",
    hostDirectives: [
        {
            directive: RootPrimitive,
            inputs: [
                "calendarRoot: model",
                "events",
                "defaultEvents",
                "defaultCalendars",
                "settings",
                "view",
                "defaultView",
                "days",
                "date",
                "defaultDate",
                "features",
                "now",
                "createId",
                "calendarRef",
                "weekNumberColumn",
                "host",
                "longPressDelay",
                "dragThreshold",
                "autoScroll",
            ],
            outputs: [
                "eventsChange",
                "viewChange",
                "viewChangeDetails",
                "dateChange",
                "eventClick",
                "dateClick",
                "moreClick",
                "todayChange",
                "announce",
            ],
        },
    ],
    host: { "data-slot": "event-calendar", "[class]": "classes()" },
})
export class EventCalendarRoot extends EventCalendarPart<RootState> {
    readonly #root = inject(RootPrimitive);
    readonly state = this.#root.state;
    /** the root's model (`model().run(…)`) */
    readonly model = this.#root.model;
    /** the root's engine */
    readonly engine = this.#root.engine;
    protected readonly base = schedule.root();

    /** a range was selected (`selection()`): React's `onSelect` */
    readonly rangeSelect = output<CalendarEngineEventOf<"select">>();
    /** an event was moved or resized (`dragAndDrop()`, `resize()`): React's `onEventDrop` */
    readonly eventDrop = output<CalendarEngineEventOf<"drop">>();
    /** something from outside was dropped (`externalDrop()`): React's `onExternalDrop` */
    readonly externalDrop = output<CalendarEngineEventOf<"external-drop">>();

    constructor() {
        super();
        // The engine's events of the features, as React's Root calls them;
        // a feature not installed never emits its own.
        const unsubscribe = this.#root.engine.subscribe((event) => {
            if (event.type === "select") this.rangeSelect.emit(event);
            else if (event.type === "drop") this.eventDrop.emit(event);
            else if (event.type === "external-drop")
                this.externalDrop.emit(event);
        });
        inject(DestroyRef).onDestroy(unsubscribe);
    }
}

// ─── Month (and the all-day row's days) ─────────────────────────────────────

/**
 * A month's grid (`role="grid"`): name it with `aria-label`. Its
 * ColumnHeaders, then its Weeks.
 */
@Directive({
    selector: "[fuiEventCalendarDayGrid]",
    exportAs: "fuiEventCalendarDayGrid",
    hostDirectives: [DayGridPrimitive],
    host: { "data-slot": "event-calendar-day-grid", "[class]": "classes()" },
})
export class EventCalendarDayGrid extends EventCalendarPart<DayGridState> {
    readonly state = inject(DayGridPrimitive).state;
    protected readonly base = schedule.dayGrid();
}

/**
 * The header row: its `<ng-template let-date>` renders a ColumnHeader per
 * weekday (a month) or per day (a time grid).
 */
@Component({
    selector: "[fuiEventCalendarColumnHeaders]",
    exportAs: "fuiEventCalendarColumnHeaders",
    imports: [ColumnHeadersItemPrimitive, NgTemplateOutlet],
    hostDirectives: [ColumnHeadersPrimitive],
    host: {
        "data-slot": "event-calendar-column-headers",
        "[class]": "classes()",
    },
    template: `<ng-template calendarColumnHeadersItem let-date><ng-container [ngTemplateOutlet]="content() ?? null" [ngTemplateOutletContext]="{ $implicit: date, date }" /></ng-template>`,
})
export class EventCalendarColumnHeaders extends EventCalendarPart<ColumnHeadersState> {
    readonly state = inject(ColumnHeadersPrimitive).state;
    protected readonly content = contentChild(TemplateRef, {
        descendants: false,
    });
    protected readonly base = schedule.columnHeaders();
}

/** A weekday's or a day's header (`[date]`); its text is the app's (`injectDayHeader`). */
@Directive({
    selector: "[fuiEventCalendarColumnHeader]",
    exportAs: "fuiEventCalendarColumnHeader",
    hostDirectives: [
        {
            directive: ColumnHeaderPrimitive,
            inputs: ["calendarColumnHeader: date"],
        },
    ],
    host: {
        "data-slot": "event-calendar-column-header",
        "[class]": "classes()",
    },
})
export class EventCalendarColumnHeader extends EventCalendarPart<ColumnHeaderState> {
    readonly state = inject(ColumnHeaderPrimitive).state;
    protected readonly base = schedule.columnHeader();
}

/** A month's rows: `<ng-template fuiEventCalendarWeeks let-week>` renders a Week per row (no element). */
@Directive({
    selector: "[fuiEventCalendarWeeks]",
    hostDirectives: [WeeksPrimitive],
})
// biome-ignore lint/complexity/noStaticOnlyClass: the directive is its host directive and its template context guard
export class EventCalendarWeeks {
    static ngTemplateContextGuard(
        _directive: EventCalendarWeeks,
        _context: unknown,
    ): _context is WeeksContext {
        return true;
    }
}

/**
 * A month's row (`[week]`): a Day per day (its Days), after a WeekNumber if
 * the app renders one (give the Root `weekNumberColumn`).
 */
@Directive({
    selector: "[fuiEventCalendarWeek]",
    exportAs: "fuiEventCalendarWeek",
    hostDirectives: [
        { directive: WeekPrimitive, inputs: ["calendarWeek: week"] },
    ],
    host: { "data-slot": "event-calendar-week", "[class]": "classes()" },
})
export class EventCalendarWeek extends EventCalendarPart<WeekState> {
    readonly state = inject(WeekPrimitive).state;
    protected readonly base = schedule.week();
}

/**
 * A row's week number, in the inset before its days: its text is the app's
 * (`#number="fuiEventCalendarWeekNumber"`, then `number.state()?.weekNumber`).
 */
@Directive({
    selector: "[fuiEventCalendarWeekNumber]",
    exportAs: "fuiEventCalendarWeekNumber",
    hostDirectives: [WeekNumberPrimitive],
    host: {
        "data-slot": "event-calendar-week-number",
        "[class]": "classes()",
    },
})
export class EventCalendarWeekNumber extends EventCalendarPart<WeekNumberState> {
    readonly state = inject(WeekNumberPrimitive).state;
    protected readonly base = schedule.weekNumber();
}

/**
 * The days of the enclosing row (no element): after a WeekNumber or the
 * all-day row's label, `<ng-template fuiEventCalendarDays let-day>` renders
 * a Day per day.
 */
@Directive({
    selector: "[fuiEventCalendarDays]",
    hostDirectives: [DaysPrimitive],
})
// biome-ignore lint/complexity/noStaticOnlyClass: the directive is its host directive and its template context guard
export class EventCalendarDays {
    static ngTemplateContextGuard(
        _directive: EventCalendarDays,
        _context: unknown,
    ): _context is DaysContext {
        return true;
    }
}

/**
 * A day of a month or of the all-day row (`[day]`): a cell of the roving
 * focus. Put a DayHeader (its DayNumber, its More) and its DayEvents inside.
 */
@Directive({
    selector: "[fuiEventCalendarDay]",
    exportAs: "fuiEventCalendarDay",
    hostDirectives: [{ directive: DayPrimitive, inputs: ["calendarDay: day"] }],
    host: { "data-slot": "event-calendar-day", "[class]": "classes()" },
})
export class EventCalendarDay extends EventCalendarPart<DayState> {
    readonly state = inject(DayPrimitive).state;
    protected readonly base = schedule.day();
}

/** A day's events: its `<ng-template let-segment>` renders a Segment per event that starts in it. */
@Component({
    selector: "[fuiEventCalendarDayEvents]",
    exportAs: "fuiEventCalendarDayEvents",
    imports: [DayEventsItemPrimitive, NgTemplateOutlet],
    hostDirectives: [DayEventsPrimitive],
    host: {
        "data-slot": "event-calendar-day-events",
        "[class]": "classes()",
    },
    template: `<ng-template calendarDayEventsItem let-segment><ng-container [ngTemplateOutlet]="content() ?? null" [ngTemplateOutletContext]="{ $implicit: segment, segment }" /></ng-template>`,
})
export class EventCalendarDayEvents extends EventCalendarPart<DayEventsState> {
    readonly state = inject(DayEventsPrimitive).state;
    protected readonly content = contentChild(TemplateRef, {
        descendants: false,
    });
    protected readonly base = schedule.dayEvents();
}

/**
 * An event in a day grid (`[segment]`): a soft chip in the palette the app
 * gives it. Its content (an EventTitle) is the app's.
 */
@Directive({
    selector: "[fuiEventCalendarSegment]",
    exportAs: "fuiEventCalendarSegment",
    hostDirectives: [
        { directive: SegmentPrimitive, inputs: ["calendarSegment: segment"] },
    ],
    host: { "data-slot": "event-calendar-segment", "[class]": "classes()" },
})
export class EventCalendarSegment extends EventCalendarPart<SegmentState> {
    readonly state = inject(SegmentPrimitive).state;
    protected readonly base = schedule.segment();
}

/**
 * A day's "+N more", rendered while some of its events do not fit: its
 * label is the consumer's `<ng-template let-more>` (`more.hiddenCount`);
 * what it opens is the app's (`(moreClick)` on the Root), or the layer's
 * MorePopover.
 *
 *   <span fuiEventCalendarMore><ng-template let-more>+{{ more.hiddenCount }}</ng-template></span>
 */
@Component({
    selector: "[fuiEventCalendarMore]",
    imports: [MorePrimitive, NgTemplateOutlet],
    host: { class: "contents" },
    template: `<button *calendarMore="let more" data-slot="event-calendar-more" [class]="classes(more)"><ng-container [ngTemplateOutlet]="label() ?? null" [ngTemplateOutletContext]="{ $implicit: more }" /></button>`,
})
export class EventCalendarMore {
    readonly userClass = input<ClassName<MoreState>>("", { alias: "class" });
    protected readonly label = contentChild(TemplateRef, {
        descendants: false,
    });
    protected classes(state: MoreState): string {
        return withClass(schedule.more(), this.userClass(), state);
    }
}

// ─── Time grid (week, day, `days`) ──────────────────────────────────────────

/**
 * A time grid (`role="grid"`): name it with `aria-label`. Its
 * ColumnHeaders, its AllDayRow, then a Scroller holding a Body with the
 * SlotRows and the Columns.
 */
@Directive({
    selector: "[fuiEventCalendarTimeGrid]",
    exportAs: "fuiEventCalendarTimeGrid",
    hostDirectives: [TimeGridPrimitive],
    host: { "data-slot": "event-calendar-time-grid", "[class]": "classes()" },
})
export class EventCalendarTimeGrid extends EventCalendarPart<TimeGridState> {
    readonly state = inject(TimeGridPrimitive).state;
    protected readonly base = schedule.timeGrid();
}

/** The all-day row: an AllDayLabel, then Days of Days with their DayEvents. */
@Directive({
    selector: "[fuiEventCalendarAllDayRow]",
    exportAs: "fuiEventCalendarAllDayRow",
    hostDirectives: [AllDayRowPrimitive],
    host: {
        "data-slot": "event-calendar-all-day-row",
        "[class]": "classes()",
    },
})
export class EventCalendarAllDayRow extends EventCalendarPart<AllDayRowState> {
    readonly state = inject(AllDayRowPrimitive).state;
    protected readonly base = schedule.allDayRow();
}

/** What scrolls the slots (the engine autoscrolls it during a gesture). */
@Directive({
    selector: "[fuiEventCalendarScroller]",
    exportAs: "fuiEventCalendarScroller",
    hostDirectives: [ScrollerPrimitive],
    host: { "data-slot": "event-calendar-scroller", "[class]": "classes()" },
})
export class EventCalendarScroller extends EventCalendarPart<ScrollerState> {
    readonly state = inject(ScrollerPrimitive).state;
    protected readonly base = schedule.scroller();
}

/** The slot rows: `<ng-template fuiEventCalendarSlotRows let-slot>` renders a SlotRow per slot (no element). */
@Directive({
    selector: "[fuiEventCalendarSlotRows]",
    hostDirectives: [SlotRowsPrimitive],
})
// biome-ignore lint/complexity/noStaticOnlyClass: the directive is its host directive and its template context guard
export class EventCalendarSlotRows {
    static ngTemplateContextGuard(
        _directive: EventCalendarSlotRows,
        _context: unknown,
    ): _context is SlotRowsContext {
        return true;
    }
}

/** A row of slots (`[slot]`): its SlotLabel, then Slots. */
@Directive({
    selector: "[fuiEventCalendarSlotRow]",
    exportAs: "fuiEventCalendarSlotRow",
    hostDirectives: [
        { directive: SlotRowPrimitive, inputs: ["calendarSlotRow: slot"] },
    ],
    host: { "data-slot": "event-calendar-slot-row", "[class]": "classes()" },
})
export class EventCalendarSlotRow extends EventCalendarPart<SlotRowState> {
    readonly state = inject(SlotRowPrimitive).state;
    protected readonly base = schedule.slotRow();
}

/** A slot row's label, in the axis: its time is the app's (`injectSlotLabel`). */
@Directive({
    selector: "[fuiEventCalendarSlotLabel]",
    exportAs: "fuiEventCalendarSlotLabel",
    hostDirectives: [SlotLabelPrimitive],
    host: {
        "data-slot": "event-calendar-slot-label",
        "[class]": "classes()",
    },
})
export class EventCalendarSlotLabel extends EventCalendarPart<SlotLabelState> {
    readonly state = inject(SlotLabelPrimitive).state;
    protected readonly base = schedule.slotLabel();
}

/**
 * The days of the enclosing slot row (no element):
 * `<ng-template fuiEventCalendarSlots let-column>` renders a Slot per column.
 */
@Directive({
    selector: "[fuiEventCalendarSlots]",
    hostDirectives: [SlotsPrimitive],
})
// biome-ignore lint/complexity/noStaticOnlyClass: the directive is its host directive and its template context guard
export class EventCalendarSlots {
    static ngTemplateContextGuard(
        _directive: EventCalendarSlots,
        _context: unknown,
    ): _context is SlotsContext {
        return true;
    }
}

/**
 * A day's cell at a time (`[date]`): a cell of the roving focus, where a
 * press selects from. The package's slot views render again only for the
 * day whose events changed, as React's memoised Slot.
 */
@Directive({
    selector: "[fuiEventCalendarSlot]",
    exportAs: "fuiEventCalendarSlot",
    hostDirectives: [
        { directive: SlotPrimitive, inputs: ["calendarSlot: date"] },
    ],
    host: { "data-slot": "event-calendar-slot", "[class]": "classes()" },
})
export class EventCalendarSlot extends EventCalendarPart<SlotState> {
    readonly state = inject(SlotPrimitive).state;
    protected readonly base = schedule.slot();
}

/** The columns' layer over the slot rows: its `<ng-template let-column>` renders a Column per day. */
@Component({
    selector: "[fuiEventCalendarColumns]",
    exportAs: "fuiEventCalendarColumns",
    imports: [ColumnsItemPrimitive, NgTemplateOutlet],
    hostDirectives: [ColumnsPrimitive],
    host: { "data-slot": "event-calendar-columns", "[class]": "classes()" },
    template: `<ng-template calendarColumnsItem let-column><ng-container [ngTemplateOutlet]="content() ?? null" [ngTemplateOutletContext]="{ $implicit: column, column }" /></ng-template>`,
})
export class EventCalendarColumns extends EventCalendarPart<ColumnsState> {
    readonly state = inject(ColumnsPrimitive).state;
    protected readonly content = contentChild(TemplateRef, {
        descendants: false,
    });
    protected readonly base = schedule.columns();
}

/**
 * A day's column (`[column]`): its ColumnEvents, and the features'
 * NowIndicator, BusinessHours, Selection and DragPreview.
 */
@Directive({
    selector: "[fuiEventCalendarColumn]",
    exportAs: "fuiEventCalendarColumn",
    hostDirectives: [
        { directive: ColumnPrimitive, inputs: ["calendarColumn: column"] },
    ],
    host: { "data-slot": "event-calendar-column", "[class]": "classes()" },
})
export class EventCalendarColumn extends EventCalendarPart<ColumnState> {
    readonly state = inject(ColumnPrimitive).state;
    protected readonly base = schedule.column();
}

/** A day's timed events: its `<ng-template let-segment>` renders a TimeEvent per event. */
@Component({
    selector: "[fuiEventCalendarColumnEvents]",
    exportAs: "fuiEventCalendarColumnEvents",
    imports: [ColumnEventsItemPrimitive, NgTemplateOutlet],
    hostDirectives: [ColumnEventsPrimitive],
    host: {
        "data-slot": "event-calendar-column-events",
        "[class]": "classes()",
    },
    template: `<ng-template calendarColumnEventsItem let-segment><ng-container [ngTemplateOutlet]="content() ?? null" [ngTemplateOutletContext]="{ $implicit: segment, segment }" /></ng-template>`,
})
export class EventCalendarColumnEvents extends EventCalendarPart<ColumnEventsState> {
    readonly state = inject(ColumnEventsPrimitive).state;
    protected readonly content = contentChild(TemplateRef, {
        descendants: false,
    });
    protected readonly base = schedule.columnEvents();
}

/**
 * A timed event in its column (`[segment]`): a soft chip in the palette the
 * app gives it. Its content (an EventTitle, an EventTime) is the app's.
 */
@Directive({
    selector: "[fuiEventCalendarTimeEvent]",
    exportAs: "fuiEventCalendarTimeEvent",
    hostDirectives: [
        {
            directive: TimeEventPrimitive,
            inputs: ["calendarTimeEvent: segment"],
        },
    ],
    host: {
        "data-slot": "event-calendar-time-event",
        "[class]": "classes()",
    },
})
export class EventCalendarTimeEvent extends EventCalendarPart<TimeEventState> {
    readonly state = inject(TimeEventPrimitive).state;
    protected readonly base = schedule.timeEvent();
}

// ─── List ───────────────────────────────────────────────────────────────────

/**
 * A list view: its ListDays, and an Empty while
 * `#list="fuiEventCalendarList"` says `list.state().empty`.
 */
@Directive({
    selector: "[fuiEventCalendarList]",
    exportAs: "fuiEventCalendarList",
    hostDirectives: [ListPrimitive],
    host: { "data-slot": "event-calendar-list", "[class]": "classes()" },
})
export class EventCalendarList extends EventCalendarPart<ListState> {
    readonly state = inject(ListPrimitive).state;
    protected readonly base = schedule.list();
}

/**
 * The days that have events (no element):
 * `<ng-template fuiEventCalendarListDays let-day>` renders a ListHeading,
 * then a ListDay.
 */
@Directive({
    selector: "[fuiEventCalendarListDays]",
    hostDirectives: [ListDaysPrimitive],
})
// biome-ignore lint/complexity/noStaticOnlyClass: the directive is its host directive and its template context guard
export class EventCalendarListDays {
    static ngTemplateContextGuard(
        _directive: EventCalendarListDays,
        _context: unknown,
    ): _context is ListDaysContext {
        return true;
    }
}

/** A list day (`[day]`): its `<ng-template let-item>` renders a ListEvent per event. */
@Component({
    selector: "[fuiEventCalendarListDay]",
    exportAs: "fuiEventCalendarListDay",
    imports: [ListDayItemPrimitive, NgTemplateOutlet],
    hostDirectives: [
        { directive: ListDayPrimitive, inputs: ["calendarListDay: day"] },
    ],
    host: { "data-slot": "event-calendar-list-day", "[class]": "classes()" },
    template: `<ng-template calendarListDayItem let-item><ng-container [ngTemplateOutlet]="content() ?? null" [ngTemplateOutletContext]="{ $implicit: item, item }" /></ng-template>`,
})
export class EventCalendarListDay extends EventCalendarPart<ListDayState> {
    readonly state = inject(ListDayPrimitive).state;
    protected readonly content = contentChild(TemplateRef, {
        descendants: false,
    });
    protected readonly base = schedule.listDay();
}

/** An event of a list day (`[item]`): the chip as a row, a tab stop of its own. */
@Directive({
    selector: "[fuiEventCalendarListEvent]",
    exportAs: "fuiEventCalendarListEvent",
    hostDirectives: [
        { directive: ListEventPrimitive, inputs: ["calendarListEvent: item"] },
    ],
    host: {
        "data-slot": "event-calendar-list-event",
        "[class]": "classes()",
    },
})
export class EventCalendarListEvent extends EventCalendarPart<ListEventState> {
    readonly state = inject(ListEventPrimitive).state;
    protected readonly base = schedule.listEvent();
}

export { type ClassName, withClass };
