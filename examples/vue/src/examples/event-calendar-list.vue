<script setup lang="ts">
import {
    type AnyTypes,
    type CalendarEventJson,
    type ListItem,
    useCalendar,
    useDayHeader,
} from "@fragiola/calendar-vue";
import {
    type EventSourcesFeature,
    eventSources,
} from "@fragiola/calendar-vue/event-sources";
import { defineComponent, h, onBeforeUnmount, onMounted, type PropType } from "vue";
import { ButtonGroup } from "#/components/ui/button-group";
import { EventCalendar } from "#/components/ui/event-calendar";

// A list view whose events come from a server: the agenda of the month,
// each day under its heading and each event as a row, the time before the
// title. The events are fetched as the view moves (`eventSources()` says
// which days are missing; the fetching is the app's, here a fake server
// that answers after a delay) and EventCalendar.Loading spins meanwhile.
// Go to the next month: its days load. A month with no events shows Empty.

const features = [eventSources()] as const;

const pad = (n: number) => String(n).padStart(2, "0");

const MEETINGS = [
    { title: "Stand-up", start: "09:00", end: "09:15" },
    { title: "Customer call", start: "11:00", end: "12:00" },
    { title: "Code review", start: "14:00", end: "15:00" },
];

// The fake server: a few meetings on some weekdays of the range, the same
// ones for the same days, after 600ms. Nothing after next month.
function fetchEvents(
    sourceId: string,
    range: { start: string; end: string },
): Promise<CalendarEventJson[]> {
    return new Promise((resolve) => {
        window.setTimeout(() => {
            const events: CalendarEventJson[] = [];
            const today = new Date();
            const last = new Date(today.getFullYear(), today.getMonth() + 2, 1);
            const date = new Date(`${range.start}T00:00:00`);
            while (date < new Date(`${range.end}T00:00:00`) && date < last) {
                const weekday = date.getDay();
                const iso = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
                MEETINGS.forEach((meeting, index) => {
                    if (weekday === 0 || weekday === 6) return;
                    if ((date.getDate() + index) % 3 !== 0) return;
                    events.push({
                        id: `${sourceId}-${iso}-${index}`,
                        title: meeting.title,
                        allDay: false,
                        start: new Date(
                            `${iso}T${meeting.start}:00`,
                        ).toISOString(),
                        end: new Date(`${iso}T${meeting.end}:00`).toISOString(),
                    });
                });
                date.setDate(date.getDate() + 1);
            }
            resolve(events);
        }, 600);
    });
}

// Fetches what the view is missing, after every change of the model.
const FetchMissing = defineComponent({
    setup() {
        const { model } = useCalendar<AnyTypes, readonly [EventSourcesFeature]>();
        const fetchMissing = () => {
            for (const { sourceId, range } of model.get(
                "ranges-to-fetch",
                {},
            )) {
                model.run("event-sources.set-loading", {
                    sourceId,
                    range,
                    loading: true,
                });
                fetchEvents(sourceId, range).then((events) => {
                    model.run("event-sources.receive", {
                        sourceId,
                        range,
                        events,
                    });
                    model.run("event-sources.set-loading", {
                        sourceId,
                        range,
                        loading: false,
                    });
                });
            }
        };
        let stop: (() => void) | undefined;
        onMounted(() => {
            fetchMissing();
            stop = model.subscribe(fetchMissing);
        });
        onBeforeUnmount(() => stop?.());
        return () => null;
    },
});

const Heading = defineComponent({
    props: { date: { type: String, required: true } },
    setup(props) {
        const parts = useDayHeader(() => props.date, {
            weekday: "long",
            month: "long",
            day: "numeric",
        });
        return () =>
            h(EventCalendar.ListHeading, null, () =>
                parts.value.map((part) => part.value).join(""),
            );
    },
});

const TIME = new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit",
});

// An event as a row: its times, then its title.
const Row = defineComponent({
    props: { item: { type: Object as PropType<ListItem>, required: true } },
    setup(props) {
        const { model } = useCalendar();
        return () => {
            const event = model.get("event-by", { id: props.item.eventId });
            return h(EventCalendar.ListEvent, { item: props.item }, () => [
                h(EventCalendar.EventTime, { class: "w-32 shrink-0" }, () =>
                    event
                        ? TIME.formatRange(
                              Date.parse(event.start),
                              Date.parse(event.end),
                          )
                        : null,
                ),
                h(EventCalendar.EventTitle, null, () => event?.title),
            ]);
        };
    },
});
</script>

<template>
    <div class="palette-surface w-full bg-palette-base text-palette-contrast">
        <EventCalendar.Root
            default-view="list"
            :features="features"
            :settings="{ eventSources: [{ id: 'team' }] }"
            class="h-[480px]"
        >
            <FetchMissing />
            <EventCalendar.Toolbar>
                <EventCalendar.Title />
                <EventCalendar.Loading />
                <EventCalendar.Today />
                <ButtonGroup.Root>
                    <EventCalendar.Previous aria-label="Previous month" />
                    <EventCalendar.Next aria-label="Next month" />
                </ButtonGroup.Root>
            </EventCalendar.Toolbar>
            <EventCalendar.List v-slot="{ empty }">
                <EventCalendar.Empty v-if="empty">No meetings</EventCalendar.Empty>
                <EventCalendar.ListDays v-else v-slot="{ day }">
                    <section :key="day.date">
                        <Heading :date="day.date" />
                        <EventCalendar.ListDay v-slot="{ item }" :day="day">
                            <Row :item="item" />
                        </EventCalendar.ListDay>
                    </section>
                </EventCalendar.ListDays>
            </EventCalendar.List>
        </EventCalendar.Root>
    </div>
</template>
