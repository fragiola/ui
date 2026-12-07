import {
    afterNextRender,
    Component,
    computed,
    Directive,
    ElementRef,
    input,
    output,
    viewChild,
} from "@angular/core";
import {
    type CalendarEngineEventOf,
    type CalendarEventJson,
    type CalendarEventOf,
    type CalendarModel,
    type CalendarSettingsJson,
    type DateInput,
    type FormatOptions,
    injectCalendar,
    injectCalendarView,
    resolveTimeZone,
    type ViewType,
} from "@fragiola/calendar-angular";
import { dragAndDrop } from "@fragiola/calendar-angular/drag-and-drop";
import { nowIndicator } from "@fragiola/calendar-angular/now-indicator";
import { resize } from "@fragiola/calendar-angular/resize";
import { selection } from "@fragiola/calendar-angular/selection";
import type { cn } from "#/lib/cn";
import { BUTTON_GROUP } from "#/ui/button-group";
import {
    EventCalendarNext,
    EventCalendarPrevious,
    EventCalendarTitle,
    EventCalendarToday,
    EventCalendarToolbar,
    EventCalendarViewSwitch,
    type ViewOption,
} from "../controls";
import { EventCalendarDragPreview } from "../features/drag-and-drop";
import { EventCalendarNowIndicator } from "../features/now-indicator";
import { EventCalendarResizeHandle } from "../features/resize";
import { EventCalendarSelection } from "../features/selection";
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
} from "../layout";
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
    EventCalendarWeeks,
} from "../parts";

// EventCalendar.Template.Simple — a whole event calendar in one line, from
// its events, in Angular (React's: ui/event-calendar/templates/simple.tsx):
//
//   readonly events: CalendarEventJson[] = [
//       { id: "standup", title: "Stand-up", allDay: false,
//         start: "2026-12-07T09:00:00-03:00", end: "2026-12-07T09:15:00-03:00" },
//       { id: "offsite", title: "Offsite", allDay: true,
//         start: "2026-12-10", end: "2026-12-12" },
//   ];
//   <div fuiEventCalendarTemplateSimple [defaultEvents]="events" defaultView="week"></div>
//
// The toolbar (the view's title, Today, Previous and Next, the view switch)
// above the view shown: a month (the weekdays, each day's number and its
// events, "+N more" opening the day's hidden events), a week or a day (the
// days' headers, the all-day row, the slot rows with their hours and the
// timed events over them, the current time, opened at 08:00) or a list
// (each day's heading and its events). Every event shows its title, a timed
// one its time too, and can be moved and resized; a range of days or slots
// can be selected. Its features: selection, drag and drop, resize and the
// now indicator. It is assembled from the `EVENT_CALENDAR` parts and
// nothing else: a calendar that outgrows it (an event's palette per
// calendar, an editor, week numbers, events from a server) copies this file
// and edits the parts. Other templates are examples to copy, never registry
// code.
//
// The model: the Root makes it from `defaultEvents`, `defaultView` and
// `defaultDate`, read once at mount, with `settings` (a day shows two
// events and "+N more": `dayMaxEvents: 2` unless given). `views` picks the
// view switch's views. The Root's events are forwarded: `(eventsChange)`,
// `(viewChange)`, `(dateChange)`, `(eventClick)`, `(dateClick)`,
// `(rangeSelect)` and `(eventDrop)`. A calendar that controls its events,
// its view or its date (`[(events)]`, `[(view)]`, `[(date)]`) or takes
// another Root input is the parts' (the inputs stay flat and few).
//
// The template rules (the same as Input.Template.Simple):
// 1. No style of its own — no class, no tv(), nothing beyond the parts
//    (its host is `contents`: the Root is the element).
// 2. No appearance inputs: an event's palette is the parts' `class`, in a
//    copy of this file.
// 3. One `class`, on the Root; the inputs stay flat and few.

const FEATURES = [
    selection(),
    dragAndDrop(),
    resize(),
    nowIndicator(),
] as const;

// ─── Text from data ─────────────────────────────────────────────────────────
// The package renders no text: titles and times are the model's data,
// formatted here in the calendar's locale and display zone.

/** `Intl` parts as one string. */
function text(parts: readonly { value: string }[]): string {
    return parts.map((part) => part.value).join("");
}

/** An occurrence's title: its own when renamed alone, else its event's. */
function titleOf(model: CalendarModel, occurrenceId: string): string {
    const occurrence = model.get("occurrence-by", { id: occurrenceId });
    if (occurrence?.title !== undefined) return occurrence.title;
    if (!occurrence) return "";
    return model.get("event-by", { id: occurrence.eventId })?.title ?? "";
}

const FORMATS = new Map<string, Intl.DateTimeFormat>();

/** An occurrence's start and end as wall-clock times in the display zone. */
function timesOf(model: CalendarModel, occurrenceId: string): string {
    const occurrence = model.get("occurrence-by", { id: occurrenceId });
    if (!occurrence || occurrence.allDay) return "";
    const { locale, timeZone } = model.state.settings;
    const zone = resolveTimeZone(timeZone);
    const key = `${locale} ${zone}`;
    let format = FORMATS.get(key);
    if (!format) {
        format = new Intl.DateTimeFormat(locale || undefined, {
            hour: "numeric",
            minute: "2-digit",
            timeZone: zone,
        });
        FORMATS.set(key, format);
    }
    return format.formatRange(
        Date.parse(occurrence.start),
        Date.parse(occurrence.end),
    );
}

const LONG_DAY: FormatOptions = {
    weekday: "long",
    month: "long",
    day: "numeric",
};

/** What every view reads: the model, and its text helpers. */
@Directive()
abstract class ViewText {
    readonly #context = injectCalendar();
    protected readonly longDay = LONG_DAY;

    protected title(occurrenceId: string): string {
        return titleOf(this.#context.model(), occurrenceId);
    }

    protected times(occurrenceId: string): string {
        return timesOf(this.#context.model(), occurrenceId);
    }

    /** A day's header (`useDayHeader`'s parts) as text. */
    protected day(date: string, format?: FormatOptions): string {
        return text(
            this.#context
                .model()
                .get(
                    "day-header-by",
                    format === undefined ? { date } : { date, format },
                ) ?? [],
        );
    }

    /** A slot's hour (`useSlotLabel`'s parts) as text. */
    protected hour(time: string): string {
        return text(
            this.#context
                .model()
                .get("slot-label-by", { time, format: { hour: "numeric" } }) ??
                [],
        );
    }
}

// ─── Month ──────────────────────────────────────────────────────────────────

@Component({
    selector: "fui-event-calendar-template-month",
    imports: [
        EventCalendarDayGrid,
        EventCalendarColumnHeaders,
        EventCalendarColumnHeader,
        EventCalendarWeeks,
        EventCalendarWeek,
        EventCalendarDays,
        EventCalendarDay,
        EventCalendarDayHeader,
        EventCalendarDayNumber,
        EventCalendarMorePopover,
        EventCalendarDayEvents,
        EventCalendarSegment,
        EventCalendarEventTitle,
        EventCalendarListHeading,
        EventCalendarResizeHandle,
        EventCalendarSelection,
        EventCalendarDragPreview,
    ],
    host: { class: "contents" },
    template: `
        <div fuiEventCalendarDayGrid aria-label="Month">
            <div fuiEventCalendarColumnHeaders>
                <ng-template let-date>
                    <div fuiEventCalendarColumnHeader [date]="date">{{ day(date, { weekday: "short" }) }}</div>
                </ng-template>
            </div>
            <ng-template fuiEventCalendarWeeks let-week>
                <div fuiEventCalendarWeek [week]="week">
                    <ng-template fuiEventCalendarDays let-cell>
                        <div fuiEventCalendarDay [day]="cell">
                            <div fuiEventCalendarDayHeader>
                                <span fuiEventCalendarDayNumber [day]="cell"></span>
                                <ng-template fuiEventCalendarMorePopover let-state>
                                    <h3 fuiEventCalendarListHeading>{{ day(state.date, longDay) }}</h3>
                                    @for (id of state.hiddenOccurrenceIds; track id) {
                                        <span fuiEventCalendarEventTitle>{{ title(id) }}</span>
                                    }
                                </ng-template>
                            </div>
                            <div fuiEventCalendarDayEvents>
                                <ng-template let-segment>
                                    <div fuiEventCalendarSegment [segment]="segment">
                                        <span fuiEventCalendarEventTitle>{{ title(segment.occurrenceId) }}</span>
                                        <div fuiEventCalendarResizeHandle edge="start"></div>
                                        <div fuiEventCalendarResizeHandle edge="end"></div>
                                    </div>
                                </ng-template>
                            </div>
                        </div>
                    </ng-template>
                    <div fuiEventCalendarSelection></div>
                    <div fuiEventCalendarDragPreview></div>
                </div>
            </ng-template>
        </div>
    `,
})
class TemplateMonth extends ViewText {}

// ─── Week and day ───────────────────────────────────────────────────────────

@Component({
    selector: "fui-event-calendar-template-time-grid",
    imports: [
        EventCalendarTimeGrid,
        EventCalendarColumnHeaders,
        EventCalendarColumnHeader,
        EventCalendarAllDayRow,
        EventCalendarAllDayLabel,
        EventCalendarDays,
        EventCalendarDay,
        EventCalendarDayEvents,
        EventCalendarSegment,
        EventCalendarEventTitle,
        EventCalendarEventTime,
        EventCalendarResizeHandle,
        EventCalendarMorePopover,
        EventCalendarListHeading,
        EventCalendarSelection,
        EventCalendarDragPreview,
        EventCalendarScroller,
        EventCalendarBody,
        EventCalendarSlotRows,
        EventCalendarSlotRow,
        EventCalendarSlotLabel,
        EventCalendarSlots,
        EventCalendarSlot,
        EventCalendarColumns,
        EventCalendarColumn,
        EventCalendarColumnEvents,
        EventCalendarTimeEvent,
        EventCalendarNowIndicator,
    ],
    host: { class: "contents" },
    template: `
        <div fuiEventCalendarTimeGrid [attr.aria-label]="label()">
            <div fuiEventCalendarColumnHeaders>
                <ng-template let-date>
                    <div fuiEventCalendarColumnHeader [date]="date">{{ day(date) }}</div>
                </ng-template>
            </div>
            <div fuiEventCalendarAllDayRow>
                <div fuiEventCalendarAllDayLabel></div>
                <ng-template fuiEventCalendarDays let-cell>
                    <div fuiEventCalendarDay [day]="cell">
                        <div fuiEventCalendarDayEvents>
                            <ng-template let-segment>
                                <div fuiEventCalendarSegment [segment]="segment">
                                    <span fuiEventCalendarEventTitle>{{ title(segment.occurrenceId) }}</span>
                                    <div fuiEventCalendarResizeHandle edge="start"></div>
                                    <div fuiEventCalendarResizeHandle edge="end"></div>
                                </div>
                            </ng-template>
                        </div>
                        <ng-template fuiEventCalendarMorePopover let-state>
                            <h3 fuiEventCalendarListHeading>{{ day(state.date, longDay) }}</h3>
                            @for (id of state.hiddenOccurrenceIds; track id) {
                                <span fuiEventCalendarEventTitle>{{ title(id) }}</span>
                            }
                        </ng-template>
                    </div>
                </ng-template>
                <div fuiEventCalendarSelection></div>
                <div fuiEventCalendarDragPreview></div>
            </div>
            <div fuiEventCalendarScroller #scroller>
                <div fuiEventCalendarBody>
                    <ng-template fuiEventCalendarSlotRows let-slot>
                        <div fuiEventCalendarSlotRow [slot]="slot">
                            <div fuiEventCalendarSlotLabel>
                                @if (slot.time.endsWith(":00")) {
                                    {{ hour(slot.time) }}
                                }
                            </div>
                            <ng-template fuiEventCalendarSlots let-column>
                                <div fuiEventCalendarSlot [date]="column.date"></div>
                            </ng-template>
                        </div>
                    </ng-template>
                    <div fuiEventCalendarColumns>
                        <ng-template let-column>
                            <div fuiEventCalendarColumn [column]="column">
                                <div fuiEventCalendarColumnEvents>
                                    <ng-template let-segment>
                                        <div fuiEventCalendarTimeEvent [segment]="segment">
                                            <span fuiEventCalendarEventTitle>{{ title(segment.occurrenceId) }}</span>
                                            <span fuiEventCalendarEventTime>{{ times(segment.occurrenceId) }}</span>
                                            <div fuiEventCalendarResizeHandle edge="start"></div>
                                            <div fuiEventCalendarResizeHandle edge="end"></div>
                                        </div>
                                    </ng-template>
                                </div>
                                <div fuiEventCalendarNowIndicator></div>
                                <div fuiEventCalendarSelection></div>
                                <div fuiEventCalendarDragPreview></div>
                            </div>
                        </ng-template>
                    </div>
                </div>
            </div>
        </div>
    `,
})
class TemplateTimeGrid extends ViewText {
    readonly label = input.required<string>();
    private readonly scroller = viewChild.required<
        string,
        ElementRef<HTMLElement>
    >("scroller", { read: ElementRef });

    constructor() {
        super();
        // Opens the time grid at 08:00 (the scroll position is the app's).
        afterNextRender(() => {
            const element: HTMLElement = this.scroller().nativeElement;
            const eight = element.querySelector<HTMLElement>(
                '[data-time="08:00"]',
            );
            if (eight) element.scrollTop = eight.offsetTop - 8;
        });
    }
}

// ─── List ───────────────────────────────────────────────────────────────────

@Component({
    selector: "fui-event-calendar-template-list",
    imports: [
        EventCalendarList,
        EventCalendarEmpty,
        EventCalendarListDays,
        EventCalendarListHeading,
        EventCalendarListDay,
        EventCalendarListEvent,
        EventCalendarEventTime,
        EventCalendarEventTitle,
    ],
    host: { class: "contents" },
    template: `
        <div fuiEventCalendarList #list="fuiEventCalendarList">
            @if (list.state().empty) {
                <p fuiEventCalendarEmpty></p>
            } @else {
                <ng-template fuiEventCalendarListDays let-listDay>
                    <h3 fuiEventCalendarListHeading>{{ day(listDay.date, longDay) }}</h3>
                    <div fuiEventCalendarListDay [day]="listDay">
                        <ng-template let-item>
                            <div fuiEventCalendarListEvent [item]="item">
                                <span fuiEventCalendarEventTime>{{ item.allDay ? "All day" : times(item.occurrenceId) }}</span>
                                <span fuiEventCalendarEventTitle>{{ title(item.occurrenceId) }}</span>
                            </div>
                        </ng-template>
                    </div>
                </ng-template>
            }
        </div>
    `,
})
class TemplateList extends ViewText {}

// The grid of the view shown.
@Component({
    selector: "fui-event-calendar-template-view",
    imports: [TemplateMonth, TemplateTimeGrid, TemplateList],
    host: { class: "contents" },
    template: `
        @switch (type()) {
            @case ("month") { <fui-event-calendar-template-month /> }
            @case ("list") { <fui-event-calendar-template-list /> }
            @default { <fui-event-calendar-template-time-grid [label]="type() === 'day' ? 'Day' : 'Week'" /> }
        }
    `,
})
class TemplateView {
    readonly #view = injectCalendarView();
    protected readonly type = computed(() => this.#view().type);
}

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

@Component({
    selector: "[fuiEventCalendarTemplateSimple]",
    imports: [
        EventCalendarRoot,
        EventCalendarToolbar,
        EventCalendarTitle,
        EventCalendarToday,
        BUTTON_GROUP,
        EventCalendarPrevious,
        EventCalendarNext,
        EventCalendarViewSwitch,
        TemplateView,
    ],
    host: { class: "contents" },
    template: `
        <div
            fuiEventCalendarRoot
            [features]="features"
            [defaultEvents]="defaultEvents()"
            [defaultView]="defaultView()"
            [defaultDate]="defaultDate()"
            [settings]="withLimit()"
            [class]="userClass()"
            (eventsChange)="eventsChange.emit($event)"
            (viewChange)="viewChange.emit($event)"
            (dateChange)="dateChange.emit($event)"
            (eventClick)="eventClick.emit($event)"
            (dateClick)="dateClick.emit($event)"
            (rangeSelect)="rangeSelect.emit($event)"
            (eventDrop)="eventDrop.emit($event)"
        >
            <div fuiEventCalendarToolbar>
                <h2 fuiEventCalendarTitle></h2>
                <button fuiEventCalendarToday></button>
                <div fuiButtonGroupRoot>
                    <button fuiEventCalendarPrevious></button>
                    <button fuiEventCalendarNext></button>
                </div>
                <div fuiEventCalendarViewSwitch [views]="views()"></div>
            </div>
            <fui-event-calendar-template-view />
        </div>
    `,
})
export class EventCalendarTemplateSimple {
    readonly defaultEvents = input<readonly CalendarEventJson[] | undefined>(
        undefined,
    );
    readonly defaultView = input<ViewType | undefined>(undefined);
    readonly defaultDate = input<DateInput | undefined>(undefined);
    readonly settings = input<CalendarSettingsJson | undefined>(undefined);
    /** the views the switch offers, in order (default Month, Week, Day, List) */
    readonly views = input<readonly ViewOption[] | undefined>(undefined);
    readonly userClass = input<ClassValue>("", { alias: "class" });

    readonly eventsChange = output<readonly CalendarEventOf[]>();
    readonly viewChange = output<ViewType>();
    readonly dateChange = output<string>();
    readonly eventClick = output<CalendarEngineEventOf<"event-click">>();
    readonly dateClick = output<CalendarEngineEventOf<"date-click">>();
    readonly rangeSelect = output<CalendarEngineEventOf<"select">>();
    readonly eventDrop = output<CalendarEngineEventOf<"drop">>();

    protected readonly features = FEATURES;
    protected readonly withLimit = computed(
        (): CalendarSettingsJson => ({ dayMaxEvents: 2, ...this.settings() }),
    );
}
