import { Component } from "@angular/core";
import {
    type AnyTypes,
    type CalendarEventJson,
    injectCalendarRef,
    type Segment,
} from "@fragiola/calendar-angular";
import { dragAndDrop } from "@fragiola/calendar-angular/drag-and-drop";
import { recurrence } from "@fragiola/calendar-angular/recurrence";
import { LucideRepeat } from "@lucide/angular";
import { BUTTON_GROUP } from "#/components/ui/button-group";
import { EVENT_CALENDAR } from "#/components/ui/event-calendar";

// Recurring events (`recurrence()`): a rule (an RFC 5545 RRULE) repeats an
// event, and each occurrence is an event of its own on the grid — here a
// weekly team lunch, a pay day on the 15th of every month and a sprint
// review every other Friday, each with a repeat mark. Drag one occurrence
// to another day: only that one moves (`recurringScope: "this"`, the
// default), the others keep the rule.

const pad = (n: number) => String(n).padStart(2, "0");

// The first day of this month, moved by `days` (`YYYY-MM-DD`).
function day(days: number): string {
    const today = new Date();
    const date = new Date(today.getFullYear(), today.getMonth(), 1 + days);
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

// The first given weekday (0 Sunday) of this month, moved by `weeks`.
function first(weekday: number, weeks = 0): string {
    const today = new Date();
    const start = new Date(today.getFullYear(), today.getMonth(), 1).getDay();
    return day(((weekday - start + 7) % 7) + weeks * 7);
}

const next = (date: string) => {
    const [y, m, d] = date.split("-").map(Number);
    const after = new Date(y ?? 1970, (m ?? 1) - 1, (d ?? 1) + 1);
    return `${after.getFullYear()}-${pad(after.getMonth() + 1)}-${pad(after.getDate())}`;
};

const EVENTS: CalendarEventJson[] = [
    {
        id: "lunch",
        title: "Team lunch",
        allDay: true,
        start: first(3),
        end: next(first(3)),
        recurrence: { rule: "FREQ=WEEKLY;BYDAY=WE" },
    },
    {
        id: "payday",
        title: "Pay day",
        allDay: true,
        start: day(14),
        end: day(15),
        recurrence: { rule: "FREQ=MONTHLY;BYMONTHDAY=15" },
    },
    {
        id: "review",
        title: "Sprint review",
        allDay: true,
        start: first(5),
        end: next(first(5)),
        recurrence: { rule: "FREQ=WEEKLY;INTERVAL=2;BYDAY=FR" },
    },
    {
        id: "launch",
        title: "Launch",
        allDay: true,
        start: first(2, 2),
        end: next(first(2, 2)),
    },
];

const features = [recurrence(), dragAndDrop()] as const;

@Component({
    selector: "example-event-calendar-recurring",
    imports: [EVENT_CALENDAR, BUTTON_GROUP, LucideRepeat],
    host: { class: "contents" },
    template: `
        <div class="palette-surface w-full bg-palette-base text-palette-contrast">
            <div
                fuiEventCalendarRoot
                [defaultEvents]="events"
                defaultView="month"
                [features]="features"
                [calendarRef]="calendar"
                class="palette-surface-purple h-[520px]"
            >
                <div fuiEventCalendarToolbar>
                    <h2 fuiEventCalendarTitle></h2>
                    <button fuiEventCalendarToday></button>
                    <div fuiButtonGroupRoot>
                        <button fuiEventCalendarPrevious aria-label="Previous month"></button>
                        <button fuiEventCalendarNext aria-label="Next month"></button>
                    </div>
                </div>
                <div fuiEventCalendarDayGrid aria-label="Month">
                    <div fuiEventCalendarColumnHeaders>
                        <ng-template let-date>
                            <div fuiEventCalendarColumnHeader [date]="date">{{ weekday(date) }}</div>
                        </ng-template>
                    </div>
                    <ng-template fuiEventCalendarWeeks let-week>
                        <div fuiEventCalendarWeek [week]="week">
                            <ng-template fuiEventCalendarDays let-day>
                                <div fuiEventCalendarDay [day]="day">
                                    <div fuiEventCalendarDayHeader>
                                        <span fuiEventCalendarDayNumber [day]="day"></span>
                                    </div>
                                    <div fuiEventCalendarDayEvents>
                                        <!-- an occurrence: its title (its own, if renamed alone) and a repeat
                                             mark when its event repeats (is("event-recurring")) -->
                                        <ng-template let-segment>
                                            <div fuiEventCalendarSegment [segment]="segment">
                                                @if (repeats(segment)) {
                                                    <svg lucideRepeat aria-label="Repeats" class="size-3 shrink-0"></svg>
                                                }
                                                <span fuiEventCalendarEventTitle>{{ titleOf(segment) }}</span>
                                            </div>
                                        </ng-template>
                                    </div>
                                </div>
                            </ng-template>
                            <div fuiEventCalendarDragPreview></div>
                        </div>
                    </ng-template>
                </div>
            </div>
        </div>
    `,
})
export default class EventCalendarRecurring {
    protected readonly events = EVENTS;
    protected readonly features = features;
    protected readonly calendar = injectCalendarRef<
        AnyTypes,
        typeof features
    >();

    protected weekday(date: string): string {
        const parts = this.calendar.current?.model.get("day-header-by", {
            date,
            format: { weekday: "short" },
        });
        return (parts ?? []).map((part) => part.value).join("");
    }

    protected titleOf(segment: Segment): string | undefined {
        const model = this.calendar.current?.model;
        return (
            model?.get("occurrence-by", { id: segment.occurrenceId })?.title ??
            model?.get("event-by", { id: segment.eventId })?.title
        );
    }

    protected repeats(segment: Segment): boolean {
        return (
            this.calendar.current?.model.is("event-recurring", {
                eventId: segment.eventId,
            }) ?? false
        );
    }
}
