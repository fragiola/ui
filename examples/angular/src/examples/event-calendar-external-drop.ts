import {
    afterNextRender,
    Component,
    ElementRef,
    signal,
    viewChild,
} from "@angular/core";
import {
    type AnyTypes,
    type CalendarEngineEventOf,
    type CalendarEventJson,
    injectCalendarRef,
} from "@fragiola/calendar-angular";
import { dragAndDrop } from "@fragiola/calendar-angular/drag-and-drop";
import { externalDrop } from "@fragiola/calendar-angular/external-drop";
import { EVENT_CALENDAR } from "#/components/ui/event-calendar";

// Events dropped from outside (`externalDrop()`): drag a task from the
// list onto a day's slot; the preview shows where it lands, solid since it
// comes from outside, and the drop adds it as an event of its length. A
// planned task leaves the list (`(externalDrop)` says which one landed).

/** The app's own drag type: the task's id. */
const TASK = "application/x-task";

const TASKS = [
    { id: "report", title: "Write the report", minutes: 90 },
    { id: "invoices", title: "Review invoices", minutes: 30 },
    { id: "deck", title: "Draft the deck", minutes: 60 },
];

type Task = (typeof TASKS)[number];

const features = [
    dragAndDrop(),
    externalDrop({
        accept: (types) => types.includes(TASK),
        draft: (data) => {
            const task = TASKS.find((one) => one.id === data.getData(TASK));
            return task
                ? { title: task.title, duration: { minutes: task.minutes } }
                : null;
        },
    }),
] as const;

// The day after today, at 10:00 (local).
function tomorrow(time: string): string {
    const today = new Date();
    const [hours, minutes] = time.split(":").map(Number);
    return new Date(
        today.getFullYear(),
        today.getMonth(),
        today.getDate() + 1,
        hours,
        minutes,
    ).toISOString();
}

const EVENTS: CalendarEventJson[] = [
    {
        id: "sync",
        title: "Team sync",
        allDay: false,
        start: tomorrow("10:00"),
        end: tomorrow("11:00"),
    },
];

@Component({
    selector: "example-event-calendar-external-drop",
    imports: [EVENT_CALENDAR],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex w-full gap-4 bg-palette-base text-palette-contrast">
            <ul aria-label="Tasks" class="flex w-44 shrink-0 flex-col gap-2">
                @for (task of tasks(); track task.id) {
                    <li
                        draggable="true"
                        (dragstart)="start($event, task)"
                        class="palette-blue cursor-grab rounded-md bg-palette-soft px-3 py-2 text-sm text-palette-accent"
                    >
                        <span class="block font-medium">{{ task.title }}</span>
                        <span class="text-xs">{{ task.minutes }} min</span>
                    </li>
                }
                @if (tasks().length === 0) {
                    <li class="text-sm text-palette-accent/85">Every task is planned.</li>
                }
            </ul>
            <div
                fuiEventCalendarRoot
                [defaultEvents]="events"
                defaultView="days"
                [days]="3"
                [features]="features"
                [calendarRef]="calendar"
                (externalDrop)="planned($event)"
                class="h-[440px] min-w-0 flex-1"
            >
                <div fuiEventCalendarTimeGrid aria-label="Next days">
                    <div fuiEventCalendarColumnHeaders>
                        <ng-template let-date>
                            <div fuiEventCalendarColumnHeader [date]="date">{{ header(date) }}</div>
                        </ng-template>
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
                                                <div fuiEventCalendarTimeEvent [segment]="segment" class="palette-blue">
                                                    <!-- an event's title (model data: the package renders none) -->
                                                    <span fuiEventCalendarEventTitle>{{ titleOf(segment.eventId) }}</span>
                                                </div>
                                            </ng-template>
                                        </div>
                                        <div fuiEventCalendarDragPreview></div>
                                    </div>
                                </ng-template>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `,
})
export default class EventCalendarExternalDrop {
    protected readonly events = EVENTS;
    protected readonly features = features;
    protected readonly tasks = signal<readonly Task[]>(TASKS);
    protected readonly calendar = injectCalendarRef<
        AnyTypes,
        typeof features
    >();
    private readonly scroller = viewChild.required<
        string,
        ElementRef<HTMLElement>
    >("scroller", { read: ElementRef });

    constructor() {
        afterNextRender(() => {
            const element = this.scroller().nativeElement;
            const nine = element.querySelector<HTMLElement>(
                '[data-time="09:00"]',
            );
            if (nine) element.scrollTop = nine.offsetTop - 8;
        });
    }

    protected start(event: DragEvent, task: Task): void {
        if (!event.dataTransfer) return;
        event.dataTransfer.setData(TASK, task.id);
        event.dataTransfer.setData("text/plain", task.title);
        event.dataTransfer.effectAllowed = "copy";
    }

    // The event the drop added carries the task's title: that task is planned.
    protected planned(event: CalendarEngineEventOf<"external-drop">): void {
        if (!event.eventId) return;
        const title = this.calendar.current?.model.get("event-by", {
            id: event.eventId,
        })?.title;
        this.tasks.update((left) =>
            left.filter((task) => task.title !== title),
        );
    }

    protected header(date: string): string {
        const parts = this.calendar.current?.model.get("day-header-by", {
            date,
        });
        return (parts ?? []).map((part) => part.value).join("");
    }

    protected hour(time: string): string {
        const parts = this.calendar.current?.model.get("slot-label-by", {
            time,
            format: { hour: "numeric" },
        });
        return (parts ?? []).map((part) => part.value).join("");
    }

    protected titleOf(eventId: string): string | undefined {
        return this.calendar.current?.model.get("event-by", { id: eventId })
            ?.title;
    }
}
