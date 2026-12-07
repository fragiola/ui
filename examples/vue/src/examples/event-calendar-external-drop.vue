<script setup lang="ts">
import {
    type AnyTypes,
    type CalendarEngineEventOf,
    type CalendarEventJson,
    useCalendar,
    useCalendarRef,
    useDayHeader,
    useSlotLabel,
} from "@fragiola/calendar-vue";
import { dragAndDrop } from "@fragiola/calendar-vue/drag-and-drop";
import { externalDrop } from "@fragiola/calendar-vue/external-drop";
import {
    type ComponentPublicInstance,
    defineComponent,
    h,
    onMounted,
    ref,
    useTemplateRef,
} from "vue";
import { EventCalendar } from "#/components/ui/event-calendar";

// Events dropped from outside (`externalDrop()`): drag a task from the
// list onto a day's slot; the preview shows where it lands, solid since it
// comes from outside, and the drop adds it as an event of its length. A
// planned task leaves the list (`@external-drop` says which one landed).

/** The app's own drag type: the task's id. */
const TASK = "application/x-task";

const TASKS = [
    { id: "report", title: "Write the report", minutes: 90 },
    { id: "invoices", title: "Review invoices", minutes: 30 },
    { id: "deck", title: "Draft the deck", minutes: 60 },
];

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

const tasks = ref(TASKS);
const calendar = useCalendarRef<AnyTypes, typeof features>();
// The event the drop added carries the task's title: that task is planned.
const planned = (event: CalendarEngineEventOf<"external-drop">) => {
    if (!event.eventId) return;
    const title = calendar.value?.model.get("event-by", {
        id: event.eventId,
    })?.title;
    tasks.value = tasks.value.filter((task) => task.title !== title);
};

function start(event: DragEvent, task: (typeof TASKS)[number]) {
    if (!event.dataTransfer) return;
    event.dataTransfer.setData(TASK, task.id);
    event.dataTransfer.setData("text/plain", task.title);
    event.dataTransfer.effectAllowed = "copy";
}

function scrollToMorning(element: HTMLElement | null) {
    const nine = element?.querySelector<HTMLElement>('[data-time="09:00"]');
    if (element && nine) element.scrollTop = nine.offsetTop - 8;
}

const scroller = useTemplateRef<ComponentPublicInstance>("scroller");
onMounted(() => scrollToMorning(scroller.value?.$el ?? null));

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

// An event's title (model data: the package renders none).
const Title = defineComponent({
    props: { id: { type: String, required: true } },
    setup(props) {
        const { model } = useCalendar();
        return () =>
            h(
                EventCalendar.EventTitle,
                null,
                () => model.get("event-by", { id: props.id })?.title,
            );
    },
});
</script>

<template>
    <div class="palette-surface flex w-full gap-4 bg-palette-base text-palette-contrast">
        <ul aria-label="Tasks" class="flex w-44 shrink-0 flex-col gap-2">
            <li
                v-for="task in tasks"
                :key="task.id"
                draggable="true"
                class="palette-blue cursor-grab rounded-md bg-palette-soft px-3 py-2 text-sm text-palette-accent"
                @dragstart="start($event, task)"
            >
                <span class="block font-medium">{{ task.title }}</span>
                <span class="text-xs">{{ task.minutes }} min</span>
            </li>
            <li v-if="tasks.length === 0" class="text-sm text-palette-accent/85">Every task is planned.</li>
        </ul>
        <EventCalendar.Root
            :default-events="EVENTS"
            default-view="days"
            :days="3"
            :features="features"
            :calendar-ref="calendar"
            class="h-[440px] min-w-0 flex-1"
            @external-drop="planned"
        >
            <EventCalendar.TimeGrid aria-label="Next days">
                <EventCalendar.ColumnHeaders v-slot="{ date }">
                    <Header :date="date" />
                </EventCalendar.ColumnHeaders>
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
                                <EventCalendar.ColumnEvents v-slot="{ segment }">
                                    <EventCalendar.TimeEvent v-slot="state" :segment="segment" class="palette-blue">
                                        <Title :id="state.eventId" />
                                    </EventCalendar.TimeEvent>
                                </EventCalendar.ColumnEvents>
                                <EventCalendar.DragPreview />
                            </EventCalendar.Column>
                        </EventCalendar.Columns>
                    </EventCalendar.Body>
                </EventCalendar.Scroller>
            </EventCalendar.TimeGrid>
        </EventCalendar.Root>
    </div>
</template>
