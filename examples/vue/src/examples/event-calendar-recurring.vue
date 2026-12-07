<script setup lang="ts">
import {
    type AnyTypes,
    type CalendarEventJson,
    type Segment,
    useCalendar,
    useDayHeader,
} from "@fragiola/calendar-vue";
import { dragAndDrop } from "@fragiola/calendar-vue/drag-and-drop";
import {
    type RecurrenceFeature,
    recurrence,
} from "@fragiola/calendar-vue/recurrence";
import { RepeatIcon } from "@lucide/vue";
import { defineComponent, h, type PropType } from "vue";
import { ButtonGroup } from "#/components/ui/button-group";
import { EventCalendar } from "#/components/ui/event-calendar";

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

const Weekday = defineComponent({
    props: { date: { type: String, required: true } },
    setup(props) {
        const parts = useDayHeader(() => props.date, { weekday: "short" });
        return () =>
            h(EventCalendar.ColumnHeader, { date: props.date }, () =>
                parts.value.map((part) => part.value).join(""),
            );
    },
});

// An occurrence: its title (its own, if renamed alone) and a repeat mark
// when its event repeats (`is("event-recurring")`).
const Occurrence = defineComponent({
    props: { segment: { type: Object as PropType<Segment>, required: true } },
    setup(props) {
        const { model } = useCalendar<AnyTypes, readonly [RecurrenceFeature]>();
        return () => {
            const title =
                model.get("occurrence-by", { id: props.segment.occurrenceId })
                    ?.title ??
                model.get("event-by", { id: props.segment.eventId })?.title;
            const repeats = model.is("event-recurring", {
                eventId: props.segment.eventId,
            });
            return h(EventCalendar.Segment, { segment: props.segment }, () => [
                repeats
                    ? h(RepeatIcon, { "aria-label": "Repeats", class: "size-3 shrink-0" })
                    : null,
                h(EventCalendar.EventTitle, null, () => title),
            ]);
        };
    },
});
</script>

<template>
    <div class="palette-surface w-full bg-palette-base text-palette-contrast">
        <EventCalendar.Root
            :default-events="EVENTS"
            default-view="month"
            :features="features"
            class="palette-surface-purple h-[520px]"
        >
            <EventCalendar.Toolbar>
                <EventCalendar.Title />
                <EventCalendar.Today />
                <ButtonGroup.Root>
                    <EventCalendar.Previous aria-label="Previous month" />
                    <EventCalendar.Next aria-label="Next month" />
                </ButtonGroup.Root>
            </EventCalendar.Toolbar>
            <EventCalendar.DayGrid aria-label="Month">
                <EventCalendar.ColumnHeaders v-slot="{ date }">
                    <Weekday :date="date" />
                </EventCalendar.ColumnHeaders>
                <EventCalendar.Weeks v-slot="{ week }">
                    <EventCalendar.Week :week="week">
                        <EventCalendar.Days v-slot="{ day }">
                            <EventCalendar.Day :day="day">
                                <EventCalendar.DayHeader>
                                    <EventCalendar.DayNumber :day="day" />
                                </EventCalendar.DayHeader>
                                <EventCalendar.DayEvents v-slot="{ segment }">
                                    <Occurrence :segment="segment" />
                                </EventCalendar.DayEvents>
                            </EventCalendar.Day>
                        </EventCalendar.Days>
                        <EventCalendar.DragPreview />
                    </EventCalendar.Week>
                </EventCalendar.Weeks>
            </EventCalendar.DayGrid>
        </EventCalendar.Root>
    </div>
</template>
