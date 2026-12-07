<script setup lang="ts">
import {
    type AnyTypes,
    type CalendarEngineEventOf,
    type CalendarEventJson,
    type CalendarInfoJson,
    type CalendarSettingsJson,
    type EventState,
    type RenderSlotProps,
    type TimeEventState,
    type TimeSegment,
    useCalendar,
    useCalendarRef,
    useDayHeader,
    useSlotLabel,
} from "@fragiola/calendar-vue";
import { constraints } from "@fragiola/calendar-vue/constraints";
import { dragAndDrop } from "@fragiola/calendar-vue/drag-and-drop";
import { nowIndicator } from "@fragiola/calendar-vue/now-indicator";
import { resize } from "@fragiola/calendar-vue/resize";
import { selection } from "@fragiola/calendar-vue/selection";
import {
    type ComponentPublicInstance,
    defineComponent,
    h,
    mergeProps,
    onMounted,
    type PropType,
    useTemplateRef,
} from "vue";
import { ButtonGroup } from "#/components/ui/button-group";
import { EventCalendar } from "#/components/ui/event-calendar";

// A week composed from the parts, with every gesture: drag over slots to
// select a span of time and it becomes an event; drag an event to move it
// and pull its top or bottom edge to resize it, the dashed preview showing
// the new times; Tab reaches the grid, the arrows walk the slots, Enter on
// an event grabs it for the arrows. Business hours (9 to 6, weekdays) are
// the light slots, and events are kept inside them (`constraints()`); the
// red line is now. The switch shows the week, a day or three days.

// A local date-time on a day of this week, Monday first (`HH:mm`).
function at(offset: number, time: string): string {
    const today = new Date();
    const [hours, minutes] = time.split(":").map(Number);
    return new Date(
        today.getFullYear(),
        today.getMonth(),
        today.getDate() - ((today.getDay() + 6) % 7) + offset,
        hours,
        minutes,
    ).toISOString();
}

const EVENTS: CalendarEventJson[] = [
    {
        id: "standup",
        title: "Stand-up",
        calendarId: "team",
        allDay: false,
        start: at(0, "09:00"),
        end: at(0, "09:30"),
    },
    {
        id: "roadmap",
        title: "Roadmap",
        calendarId: "team",
        allDay: false,
        start: at(1, "10:00"),
        end: at(1, "12:00"),
    },
    {
        id: "focus",
        title: "Focus time",
        calendarId: "me",
        allDay: false,
        start: at(1, "13:00"),
        end: at(1, "15:30"),
    },
    {
        id: "one-on-one",
        title: "1:1 with Sam",
        calendarId: "me",
        allDay: false,
        start: at(2, "11:00"),
        end: at(2, "11:45"),
    },
    {
        id: "demo",
        title: "Demo",
        calendarId: "team",
        allDay: false,
        start: at(3, "15:00"),
        end: at(3, "16:00"),
    },
    {
        id: "hiring",
        title: "Hiring sync",
        calendarId: "team",
        allDay: false,
        start: at(3, "15:30"),
        end: at(3, "16:30"),
    },
];

const CALENDARS: CalendarInfoJson[] = [
    { id: "team", title: "Team" },
    { id: "me", title: "Me" },
];

const PALETTES: Record<string, string> = {
    team: "palette-purple",
    me: "palette-blue",
};

const palette = (state: EventState) => PALETTES[state.calendarId ?? ""];

const features = [
    selection(),
    dragAndDrop(),
    resize(),
    nowIndicator(),
    constraints(),
] as const;

const SETTINGS: CalendarSettingsJson = {
    firstDayOfWeek: 1,
    businessHours: [
        { daysOfWeek: [1, 2, 3, 4, 5], startTime: "09:00", endTime: "18:00" },
    ],
    eventConstraint: "business-hours",
};

const calendar = useCalendarRef<AnyTypes, typeof features>();
// A selected range becomes an event, then the selection clears.
const create = (event: CalendarEngineEventOf<"select">) => {
    const model = calendar.value?.model;
    if (!model) return;
    model.run("event.add", {
        title: "New event",
        calendarId: "me",
        ...event.range,
    });
    model.run("selection.clear", {});
};

/** Opens the grid at 08:00 (the scroll position is the app's). */
function scrollToMorning(element: HTMLElement | null) {
    const eight = element?.querySelector<HTMLElement>('[data-time="08:00"]');
    if (element && eight) element.scrollTop = eight.offsetTop - 8;
}

const scroller = useTemplateRef<ComponentPublicInstance>("scroller");
onMounted(() => scrollToMorning(scroller.value?.$el ?? null));

const TIME = new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit",
});

const times = (start: string, end: string) =>
    TIME.formatRange(Date.parse(start), Date.parse(end));

const Header = defineComponent({
    props: { date: { type: String, required: true } },
    setup(props) {
        const parts = useDayHeader(() => props.date);
        return () =>
            h(EventCalendar.ColumnHeader, { date: props.date }, () =>
                parts.value.map((part) => part.value).join(""),
            );
    },
});

const Hour = defineComponent({
    props: { time: { type: String, required: true } },
    setup(props) {
        const parts = useSlotLabel(() => props.time, { hour: "numeric" });
        return () => parts.value.map((part) => part.value).join("");
    },
});

// A timed event in its calendar's palette: its title, its times, a resize
// handle at each end.
const Event = defineComponent({
    props: { segment: { type: Object as PropType<TimeSegment>, required: true } },
    setup(props) {
        const { model } = useCalendar();
        return () => {
            const event = model.get("event-by", { id: props.segment.eventId });
            return h(
                EventCalendar.TimeEvent,
                { segment: props.segment },
                {
                    render: ({ props: element, state, children }: RenderSlotProps<TimeEventState>) => [
                        h("div", mergeProps(element, { class: palette(state) }), [children]),
                    ],
                    default: () => [
                        h(EventCalendar.EventTitle, null, () => event?.title),
                        event
                            ? h(EventCalendar.EventTime, null, () => times(event.start, event.end))
                            : null,
                        h(EventCalendar.ResizeHandle, { edge: "start" }),
                        h(EventCalendar.ResizeHandle, { edge: "end" }),
                    ],
                },
            );
        };
    },
});
</script>

<template>
    <div class="palette-surface w-full bg-palette-base text-palette-contrast">
        <EventCalendar.Root
            :default-events="EVENTS"
            :default-calendars="CALENDARS"
            default-view="week"
            :features="features"
            :settings="SETTINGS"
            :calendar-ref="calendar"
            class="h-[560px]"
            @select="create"
        >
            <EventCalendar.Toolbar>
                <EventCalendar.Title />
                <EventCalendar.Today />
                <ButtonGroup.Root>
                    <EventCalendar.Previous />
                    <EventCalendar.Next />
                </ButtonGroup.Root>
                <EventCalendar.ViewSwitch
                    :views="[
                        { view: 'week', label: 'Week' },
                        { view: 'days', days: 3, label: '3 days' },
                        { view: 'day', label: 'Day' },
                    ]"
                />
            </EventCalendar.Toolbar>
            <EventCalendar.TimeGrid aria-label="Week">
                <EventCalendar.ColumnHeaders v-slot="{ date }">
                    <Header :date="date" />
                </EventCalendar.ColumnHeaders>
                <EventCalendar.AllDayRow>
                    <EventCalendar.AllDayLabel />
                    <EventCalendar.Days v-slot="{ day }">
                        <EventCalendar.Day :day="day">
                            <EventCalendar.DayEvents v-slot="{ segment }">
                                <EventCalendar.Segment :segment="segment">
                                    <template #render="{ props, state, children }">
                                        <div v-bind="props" :class="palette(state)"><component :is="children" /></div>
                                    </template>
                                </EventCalendar.Segment>
                            </EventCalendar.DayEvents>
                        </EventCalendar.Day>
                    </EventCalendar.Days>
                    <EventCalendar.Selection />
                </EventCalendar.AllDayRow>
                <EventCalendar.Scroller ref="scroller">
                    <EventCalendar.Body>
                        <EventCalendar.SlotRows v-slot="{ slot }">
                            <EventCalendar.SlotRow :slot="slot">
                                <EventCalendar.SlotLabel>
                                    <Hour v-if="slot.time.endsWith(':00')" :time="slot.time" />
                                </EventCalendar.SlotLabel>
                                <EventCalendar.Slots v-slot="{ column }">
                                    <EventCalendar.Slot :date="column.date" />
                                </EventCalendar.Slots>
                            </EventCalendar.SlotRow>
                        </EventCalendar.SlotRows>
                        <EventCalendar.Columns v-slot="{ column }">
                            <EventCalendar.Column :column="column">
                                <EventCalendar.BusinessHours />
                                <EventCalendar.ColumnEvents v-slot="{ segment }">
                                    <Event :segment="segment" />
                                </EventCalendar.ColumnEvents>
                                <EventCalendar.NowIndicator />
                                <EventCalendar.Selection />
                                <EventCalendar.DragPreview v-slot="{ preview }">
                                    <EventCalendar.EventTime>{{ times(preview.start, preview.end) }}</EventCalendar.EventTime>
                                </EventCalendar.DragPreview>
                            </EventCalendar.Column>
                        </EventCalendar.Columns>
                    </EventCalendar.Body>
                </EventCalendar.Scroller>
            </EventCalendar.TimeGrid>
        </EventCalendar.Root>
    </div>
</template>
