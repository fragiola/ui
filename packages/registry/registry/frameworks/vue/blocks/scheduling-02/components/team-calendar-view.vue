<script setup lang="ts">
import {
    type CalendarEngineEventOf,
    type EventState,
    type FormatOptions,
    type TimeSegment,
    useCalendarView,
    useDayHeader,
    useSlotLabel,
    type ViewType,
} from "@fragiola/calendar-vue";
import { RepeatIcon } from "@lucide/vue";
import {
    type ComponentPublicInstance,
    defineComponent,
    type PropType,
    type SlotsType,
    useTemplateRef,
    type VNodeChild,
    watch,
} from "vue";
import { paletteOf, type TeamCalendarModel, timesOf, titleOf } from "#/blocks/scheduling-02/data";
import { ButtonGroup } from "#/ui/button-group";
import { EventCalendar } from "#/ui/event-calendar";

type Model = TeamCalendarModel;

// The calendar: the toolbar (the range's title, Today, Previous and Next,
// Month, Week, Day and List) above the view shown, composed from the Event
// Calendar's parts so that each event wears its calendar's palette and a
// recurring one a repeat mark. Every gesture is the package's: select a
// span of days or slots, drag an event or pull an edge; on the keyboard,
// Space grabs the focused event, the arrows move it (Shift and the arrows
// resize it) and Enter drops it. What it does with them is the block's
// (its events).
const props = defineProps<{ model: Model }>();

const emit = defineEmits<{
    "event-click": [event: CalendarEngineEventOf<"event-click">];
    select: [event: CalendarEngineEventOf<"select">];
    "event-drop": [event: CalendarEngineEventOf<"drop">];
    announce: [event: CalendarEngineEventOf<"announce">];
}>();

const palette = (state: EventState) => paletteOf(state.calendarId) ?? "";

/** `Intl` parts as one string. */
function text(parts: readonly { value: string }[]): string {
    return parts.map((part) => part.value).join("");
}

// The type of the view shown (`useCalendarView`), to its slot: it reads
// the calendar, so it renders inside the Root.
const CurrentView = defineComponent({
    slots: Object as SlotsType<{ default: (scope: { type: ViewType }) => VNodeChild }>,
    setup(_, { slots }) {
        const view = useCalendarView();
        return () => slots.default({ type: view.value.type });
    },
});

// A day's header in the calendar's locale (`useDayHeader`), as text.
const DayText = defineComponent({
    props: {
        date: { type: String, required: true },
        format: { type: Object as PropType<FormatOptions>, default: undefined },
    },
    setup(props) {
        const parts = useDayHeader(
            () => props.date,
            () => props.format,
        );
        return () => text(parts.value);
    },
});

// A slot row's hour in the calendar's locale (`useSlotLabel`), as text.
const SlotTime = defineComponent({
    props: { time: { type: String, required: true } },
    setup(props) {
        const parts = useSlotLabel(() => props.time, { hour: "numeric" });
        return () => text(parts.value);
    },
});

const WEEKDAY: FormatOptions = { weekday: "short" };
const LONG_DAY: FormatOptions = {
    weekday: "long",
    month: "long",
    day: "numeric",
};

// A recurring event's mark, beside its title.
const repeats = (eventId: string) => props.model.is("event-recurring", { eventId });

const START = new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
});

// A timed event's start, and whether it is under 45 minutes (a chip with
// room for its title only: its time is still read out).
function startOf(segment: TimeSegment) {
    const occurrence = props.model.get("occurrence-by", {
        id: segment.occurrenceId,
    });
    return {
        start: occurrence ? START.format(Date.parse(occurrence.start)) : "",
        short: !occurrence || Date.parse(occurrence.end) - Date.parse(occurrence.start) < 45 * 60_000,
    };
}

/** An occurrence's start and end times (`9:30 – 10:00 AM`). */
function occurrenceTimes(occurrenceId: string): string {
    const occurrence = props.model.get("occurrence-by", { id: occurrenceId });
    return occurrence ? timesOf(occurrence.start, occurrence.end) : "";
}

// Opens the time grid at 08:00 (the scroll position is the app's).
const scroller = useTemplateRef<ComponentPublicInstance>("scroller");
watch(
    scroller,
    (instance) => {
        const element = instance?.$el as HTMLElement | null | undefined;
        const eight = element?.querySelector<HTMLElement>('[data-time="08:00"]');
        if (element && eight) element.scrollTop = eight.offsetTop - 8;
    },
    { flush: "post" },
);
</script>

<template>
    <EventCalendar.Root
        :model="props.model"
        class="h-auto min-h-0 flex-1"
        @event-click="(event: CalendarEngineEventOf<'event-click'>) => emit('event-click', event)"
        @select="(event: CalendarEngineEventOf<'select'>) => emit('select', event)"
        @event-drop="(event: CalendarEngineEventOf<'drop'>) => emit('event-drop', event)"
        @announce="(event: CalendarEngineEventOf<'announce'>) => emit('announce', event)"
    >
        <EventCalendar.Toolbar>
            <EventCalendar.Title />
            <EventCalendar.Today />
            <ButtonGroup.Root>
                <EventCalendar.Previous />
                <EventCalendar.Next />
            </ButtonGroup.Root>
            <EventCalendar.ViewSwitch />
        </EventCalendar.Toolbar>
        <CurrentView v-slot="{ type }">
            <!-- Month -->
            <EventCalendar.DayGrid v-if="type === 'month'" aria-label="Month">
                <EventCalendar.ColumnHeaders v-slot="{ date }">
                    <EventCalendar.ColumnHeader :date="date"><DayText :date="date" :format="WEEKDAY" /></EventCalendar.ColumnHeader>
                </EventCalendar.ColumnHeaders>
                <EventCalendar.Weeks v-slot="{ week }">
                    <EventCalendar.Week :week="week">
                        <EventCalendar.Days v-slot="{ day }">
                            <EventCalendar.Day :day="day">
                                <EventCalendar.DayHeader>
                                    <EventCalendar.DayNumber :day="day" />
                                    <!-- What "+N more" opens: the day, then its hidden events' titles. -->
                                    <EventCalendar.MorePopover>
                                        <template #content="state">
                                            <EventCalendar.ListHeading><DayText :date="state.date" :format="LONG_DAY" /></EventCalendar.ListHeading>
                                            <EventCalendar.EventTitle v-for="id in state.hiddenOccurrenceIds" :key="id">{{
                                                titleOf(props.model, id)
                                            }}</EventCalendar.EventTitle>
                                        </template>
                                    </EventCalendar.MorePopover>
                                </EventCalendar.DayHeader>
                                <EventCalendar.DayEvents v-slot="{ segment }">
                                    <!-- An event in a day grid: its title, its repeat mark, a handle on each edge. -->
                                    <EventCalendar.Segment :segment="segment">
                                        <template #render="{ props: element, state, children }">
                                            <div v-bind="element" :class="palette(state)"><component :is="children" /></div>
                                        </template>
                                        <RepeatIcon v-if="repeats(segment.eventId)" aria-label="Repeats" class="size-icon-xs shrink-0" />
                                        <EventCalendar.EventTitle>{{ titleOf(props.model, segment.occurrenceId) }}</EventCalendar.EventTitle>
                                        <EventCalendar.ResizeHandle edge="start" />
                                        <EventCalendar.ResizeHandle edge="end" />
                                    </EventCalendar.Segment>
                                </EventCalendar.DayEvents>
                            </EventCalendar.Day>
                        </EventCalendar.Days>
                        <EventCalendar.Selection />
                        <EventCalendar.DragPreview />
                    </EventCalendar.Week>
                </EventCalendar.Weeks>
            </EventCalendar.DayGrid>
            <!-- List -->
            <EventCalendar.List v-else-if="type === 'list'" v-slot="{ empty }">
                <EventCalendar.Empty v-if="empty" />
                <EventCalendar.ListDays v-else v-slot="{ day }">
                    <EventCalendar.ListHeading :key="`${day.date}-heading`"><DayText :date="day.date" :format="LONG_DAY" /></EventCalendar.ListHeading>
                    <EventCalendar.ListDay :key="day.date" :day="day" v-slot="{ item }">
                        <EventCalendar.ListEvent :item="item">
                            <template #render="{ props: element, state, children }">
                                <div v-bind="element" :class="palette(state)"><component :is="children" /></div>
                            </template>
                            <EventCalendar.EventTime>{{
                                item.allDay ? "All day" : occurrenceTimes(item.occurrenceId)
                            }}</EventCalendar.EventTime>
                            <RepeatIcon v-if="repeats(item.eventId)" aria-label="Repeats" class="size-icon-xs shrink-0" />
                            <EventCalendar.EventTitle>{{ titleOf(props.model, item.occurrenceId) }}</EventCalendar.EventTitle>
                        </EventCalendar.ListEvent>
                    </EventCalendar.ListDay>
                </EventCalendar.ListDays>
            </EventCalendar.List>
            <!-- Week and day -->
            <EventCalendar.TimeGrid v-else :aria-label="type === 'day' ? 'Day' : 'Week'">
                <EventCalendar.ColumnHeaders v-slot="{ date }">
                    <EventCalendar.ColumnHeader :date="date"><DayText :date="date" /></EventCalendar.ColumnHeader>
                </EventCalendar.ColumnHeaders>
                <EventCalendar.AllDayRow>
                    <EventCalendar.AllDayLabel />
                    <EventCalendar.Days v-slot="{ day }">
                        <EventCalendar.Day :day="day">
                            <EventCalendar.DayEvents v-slot="{ segment }">
                                <EventCalendar.Segment :segment="segment">
                                    <template #render="{ props: element, state, children }">
                                        <div v-bind="element" :class="palette(state)"><component :is="children" /></div>
                                    </template>
                                    <RepeatIcon v-if="repeats(segment.eventId)" aria-label="Repeats" class="size-icon-xs shrink-0" />
                                    <EventCalendar.EventTitle>{{ titleOf(props.model, segment.occurrenceId) }}</EventCalendar.EventTitle>
                                    <EventCalendar.ResizeHandle edge="start" />
                                    <EventCalendar.ResizeHandle edge="end" />
                                </EventCalendar.Segment>
                            </EventCalendar.DayEvents>
                            <EventCalendar.MorePopover>
                                <template #content="state">
                                    <EventCalendar.ListHeading><DayText :date="state.date" :format="LONG_DAY" /></EventCalendar.ListHeading>
                                    <EventCalendar.EventTitle v-for="id in state.hiddenOccurrenceIds" :key="id">{{
                                        titleOf(props.model, id)
                                    }}</EventCalendar.EventTitle>
                                </template>
                            </EventCalendar.MorePopover>
                        </EventCalendar.Day>
                    </EventCalendar.Days>
                    <EventCalendar.Selection />
                    <EventCalendar.DragPreview />
                </EventCalendar.AllDayRow>
                <EventCalendar.Scroller ref="scroller">
                    <EventCalendar.Body>
                        <EventCalendar.SlotRows v-slot="{ slot }">
                            <EventCalendar.SlotRow :slot="slot">
                                <EventCalendar.SlotLabel><SlotTime v-if="slot.time.endsWith(':00')" :time="slot.time" /></EventCalendar.SlotLabel>
                                <EventCalendar.Slots v-slot="{ column }">
                                    <EventCalendar.Slot :date="column.date" />
                                </EventCalendar.Slots>
                            </EventCalendar.SlotRow>
                        </EventCalendar.SlotRows>
                        <EventCalendar.Columns v-slot="{ column }">
                            <EventCalendar.Column :column="column">
                                <EventCalendar.ColumnEvents v-slot="{ segment }">
                                    <!-- A timed event: its title (and repeat mark) above its start, a handle at each end. -->
                                    <EventCalendar.TimeEvent :segment="segment">
                                        <template #render="{ props: element, state, children }">
                                            <div v-bind="element" :class="palette(state)"><component :is="children" /></div>
                                        </template>
                                        <span class="flex min-w-0 items-center gap-1">
                                            <RepeatIcon v-if="repeats(segment.eventId)" aria-label="Repeats" class="size-icon-xs shrink-0" />
                                            <EventCalendar.EventTitle>{{ titleOf(props.model, segment.occurrenceId) }}</EventCalendar.EventTitle>
                                        </span>
                                        <!-- Under 45 minutes a chip has room for its title only: its time is still read out. -->
                                        <span v-if="startOf(segment).short" class="sr-only">, {{ startOf(segment).start }}</span>
                                        <EventCalendar.EventTime v-else>{{ startOf(segment).start }}</EventCalendar.EventTime>
                                        <EventCalendar.ResizeHandle edge="start" />
                                        <EventCalendar.ResizeHandle edge="end" />
                                    </EventCalendar.TimeEvent>
                                </EventCalendar.ColumnEvents>
                                <EventCalendar.NowIndicator />
                                <EventCalendar.Selection />
                                <EventCalendar.DragPreview v-slot="{ preview }">
                                    <EventCalendar.EventTime>{{ timesOf(preview.start, preview.end) }}</EventCalendar.EventTime>
                                </EventCalendar.DragPreview>
                            </EventCalendar.Column>
                        </EventCalendar.Columns>
                    </EventCalendar.Body>
                </EventCalendar.Scroller>
            </EventCalendar.TimeGrid>
        </CurrentView>
    </EventCalendar.Root>
</template>
