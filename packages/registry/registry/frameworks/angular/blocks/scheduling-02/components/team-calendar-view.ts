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
    type EventState,
    type FormatOptions,
    injectCalendar,
    injectCalendarView,
} from "@fragiola/calendar-angular";
import { LucideRepeat } from "@lucide/angular";
import {
    type FEATURES,
    paletteOf,
    type TeamCalendarModel,
    timesOf,
    titleOf,
} from "#/blocks/scheduling-02/data";
import { BUTTON_GROUP } from "#/ui/button-group";
import { EVENT_CALENDAR } from "#/ui/event-calendar";

type Features = typeof FEATURES;
type Model = TeamCalendarModel;

// The calendar: the toolbar (the range's title, Today, Previous and Next,
// Month, Week, Day and List) above the view shown, composed from the Event
// Calendar's parts so that each event wears its calendar's palette and a
// recurring one a repeat mark. Every gesture is the package's: select a
// span of days or slots, drag an event or pull an edge; on the keyboard,
// Space grabs the focused event, the arrows move it (Shift and the arrows
// resize it) and Enter drops it. What it does with them is the block's
// (React's `on*` props are outputs: `(eventClick)`, `(rangeSelect)` as the
// Root names React's `onSelect`, `(eventDrop)`, `(announce)`). A component
// that renders the calendar (`contents`).

const palette = (state: EventState) => paletteOf(state.calendarId) ?? "";

const START = new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
});

const LONG_DAY: FormatOptions = {
    weekday: "long",
    month: "long",
    day: "numeric",
};

/** `Intl` parts as one string. */
function text(parts: readonly { value: string }[]): string {
    return parts.map((part) => part.value).join("");
}

/** What every view reads: the model, its text and an event's palette and repeat mark. */
@Directive()
abstract class ViewText {
    readonly #context = injectCalendar<
        { events: Record<string, unknown>; calendar: unknown },
        Features
    >();
    protected readonly longDay = LONG_DAY;
    protected readonly palette = palette;
    protected readonly repeatIcon = "size-icon-xs shrink-0";

    protected get model(): Model {
        return this.#context.model();
    }

    protected title(occurrenceId: string): string {
        return titleOf(this.model, occurrenceId);
    }

    /** A recurring event's mark, beside its title. */
    protected repeats(eventId: string): boolean {
        return this.model.is("event-recurring", { eventId });
    }

    /** A day's header (`useDayHeader`'s parts) as text. */
    protected day(date: string, format?: FormatOptions): string {
        return text(
            this.model.get(
                "day-header-by",
                format === undefined ? { date } : { date, format },
            ) ?? [],
        );
    }

    /** A slot's hour (`useSlotLabel`'s parts) as text. */
    protected hour(time: string): string {
        return text(
            this.model.get("slot-label-by", {
                time,
                format: { hour: "numeric" },
            }) ?? [],
        );
    }
}

// ─── Month ──────────────────────────────────────────────────────────────────

@Component({
    selector: "fui-scheduling-02-month",
    imports: [EVENT_CALENDAR, LucideRepeat],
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
                                    <div fuiEventCalendarSegment [segment]="segment" [class]="palette">
                                        @if (repeats(segment.eventId)) {
                                            <svg lucideRepeat aria-label="Repeats" [class]="repeatIcon"></svg>
                                        }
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
class MonthGrid extends ViewText {}

// ─── Week and day ───────────────────────────────────────────────────────────

@Component({
    selector: "fui-scheduling-02-time-grid",
    imports: [EVENT_CALENDAR, LucideRepeat],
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
                                <div fuiEventCalendarSegment [segment]="segment" [class]="palette">
                                    @if (repeats(segment.eventId)) {
                                        <svg lucideRepeat aria-label="Repeats" [class]="repeatIcon"></svg>
                                    }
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
                                        <div fuiEventCalendarTimeEvent [segment]="segment" [class]="palette">
                                            <span [class]="titleRow">
                                                @if (repeats(segment.eventId)) {
                                                    <svg lucideRepeat aria-label="Repeats" [class]="repeatIcon"></svg>
                                                }
                                                <span fuiEventCalendarEventTitle>{{ title(segment.occurrenceId) }}</span>
                                            </span>
                                            @if (short(segment.occurrenceId)) {
                                                <span [class]="srOnly">, {{ start(segment.occurrenceId) }}</span>
                                            } @else {
                                                <span fuiEventCalendarEventTime>{{ start(segment.occurrenceId) }}</span>
                                            }
                                            <div fuiEventCalendarResizeHandle edge="start"></div>
                                            <div fuiEventCalendarResizeHandle edge="end"></div>
                                        </div>
                                    </ng-template>
                                </div>
                                <div fuiEventCalendarNowIndicator></div>
                                <div fuiEventCalendarSelection></div>
                                <div fuiEventCalendarDragPreview>
                                    <ng-template let-state>
                                        <span fuiEventCalendarEventTime>{{ times(state.preview.start, state.preview.end) }}</span>
                                    </ng-template>
                                </div>
                            </div>
                        </ng-template>
                    </div>
                </div>
            </div>
        </div>
    `,
})
class TimeGridView extends ViewText {
    readonly label = input.required<string>();
    protected readonly titleRow = "flex min-w-0 items-center gap-1";
    protected readonly srOnly = "sr-only";
    protected readonly times = timesOf;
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

    /** A timed event's start (`9:30 AM`). */
    protected start(occurrenceId: string): string {
        const occurrence = this.model.get("occurrence-by", {
            id: occurrenceId,
        });
        return occurrence ? START.format(Date.parse(occurrence.start)) : "";
    }

    /** Under 45 minutes a chip has room for its title only: its time is still read out. */
    protected short(occurrenceId: string): boolean {
        const occurrence = this.model.get("occurrence-by", {
            id: occurrenceId,
        });
        return (
            !occurrence ||
            Date.parse(occurrence.end) - Date.parse(occurrence.start) <
                45 * 60_000
        );
    }
}

// ─── List ───────────────────────────────────────────────────────────────────

@Component({
    selector: "fui-scheduling-02-list",
    imports: [EVENT_CALENDAR, LucideRepeat],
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
                            <div fuiEventCalendarListEvent [item]="item" [class]="palette">
                                <span fuiEventCalendarEventTime>{{ item.allDay ? "All day" : occurrenceTimes(item.occurrenceId) }}</span>
                                @if (repeats(item.eventId)) {
                                    <svg lucideRepeat aria-label="Repeats" [class]="repeatIcon"></svg>
                                }
                                <span fuiEventCalendarEventTitle>{{ title(item.occurrenceId) }}</span>
                            </div>
                        </ng-template>
                    </div>
                </ng-template>
            }
        </div>
    `,
})
class ListView extends ViewText {
    /** An occurrence's start and end times (`9:30 – 10:00 AM`). */
    protected occurrenceTimes(occurrenceId: string): string {
        const occurrence = this.model.get("occurrence-by", {
            id: occurrenceId,
        });
        return occurrence ? timesOf(occurrence.start, occurrence.end) : "";
    }
}

// The grid of the view shown.
@Component({
    selector: "fui-scheduling-02-view",
    imports: [MonthGrid, TimeGridView, ListView],
    host: { class: "contents" },
    template: `
        @switch (type()) {
            @case ("month") { <fui-scheduling-02-month /> }
            @case ("list") { <fui-scheduling-02-list /> }
            @default { <fui-scheduling-02-time-grid [label]="type() === 'day' ? 'Day' : 'Week'" /> }
        }
    `,
})
class View {
    readonly #view = injectCalendarView();
    protected readonly type = computed(() => this.#view().type);
}

@Component({
    selector: "[fuiTeamCalendarView]",
    imports: [EVENT_CALENDAR, BUTTON_GROUP, View],
    host: { class: "contents" },
    template: `
        <div
            fuiEventCalendarRoot
            [model]="model()"
            [class]="root"
            (eventClick)="eventClick.emit($event)"
            (rangeSelect)="rangeSelect.emit($event)"
            (eventDrop)="eventDrop.emit($event)"
            (announce)="announce.emit($event)"
        >
            <div fuiEventCalendarToolbar>
                <h2 fuiEventCalendarTitle></h2>
                <button fuiEventCalendarToday></button>
                <div fuiButtonGroupRoot>
                    <button fuiEventCalendarPrevious></button>
                    <button fuiEventCalendarNext></button>
                </div>
                <div fuiEventCalendarViewSwitch></div>
            </div>
            <fui-scheduling-02-view />
        </div>
    `,
})
export class TeamCalendarView {
    readonly model = input.required<Model>();
    readonly eventClick = output<CalendarEngineEventOf<"event-click">>();
    readonly rangeSelect = output<CalendarEngineEventOf<"select">>();
    readonly eventDrop = output<CalendarEngineEventOf<"drop">>();
    readonly announce = output<CalendarEngineEventOf<"announce">>();
    protected readonly root = "h-auto min-h-0 flex-1";
}
