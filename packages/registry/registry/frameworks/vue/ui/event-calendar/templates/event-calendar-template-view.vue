<script setup lang="ts">
import {
    type CalendarModel,
    type FormatOptions,
    resolveTimeZone,
    useCalendar,
    useCalendarView,
    useDayHeader,
    useSlotLabel,
} from "@fragiola/calendar-vue";
import {
    type ComponentPublicInstance,
    defineComponent,
    type PropType,
    useTemplateRef,
    watch,
} from "vue";
import { DragPreview } from "../features/drag-and-drop";
import { NowIndicator } from "../features/now-indicator";
import { ResizeHandle } from "../features/resize";
import { Selection } from "../features/selection";
import {
    AllDayLabel,
    Body,
    DayHeader,
    DayNumber,
    Empty,
    EventTime,
    EventTitle,
    ListHeading,
    MorePopover,
} from "../layout";
import {
    AllDayRow,
    Column,
    ColumnEvents,
    ColumnHeader,
    ColumnHeaders,
    Columns,
    Day,
    DayEvents,
    DayGrid,
    Days,
    List,
    ListDay,
    ListDays,
    ListEvent,
    Scroller,
    Segment,
    Slot,
    SlotLabel,
    SlotRow,
    SlotRows,
    Slots,
    TimeEvent,
    TimeGrid,
    Week,
    Weeks,
} from "../parts";

// The grid of the view Template.Simple shows (React's `View` and the
// pieces below it in templates/simple.tsx): a month, a week or a day, or a
// list. A component of its own: it reads the calendar (`useCalendar`,
// `useCalendarView`), so it renders inside the Root.

const { model } = useCalendar();
const view = useCalendarView();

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

// Opens the time grid at 08:00 (the scroll position is the app's).
const scroller = useTemplateRef<ComponentPublicInstance>("scroller");
watch(
    scroller,
    (instance) => {
        const element = instance?.$el as HTMLElement | null | undefined;
        const eight = element?.querySelector<HTMLElement>(
            '[data-time="08:00"]',
        );
        if (element && eight) element.scrollTop = eight.offsetTop - 8;
    },
    { flush: "post" },
);
</script>

<template>
    <DayGrid v-if="view.type === 'month'" aria-label="Month">
        <ColumnHeaders v-slot="{ date }">
            <ColumnHeader :date="date"><DayText :date="date" :format="WEEKDAY" /></ColumnHeader>
        </ColumnHeaders>
        <Weeks v-slot="{ week }">
            <Week :week="week">
                <Days v-slot="{ day }">
                    <Day :day="day">
                        <DayHeader>
                            <DayNumber :day="day" />
                            <MorePopover>
                                <template #content="state">
                                    <ListHeading><DayText :date="state.date" :format="LONG_DAY" /></ListHeading>
                                    <EventTitle v-for="id in state.hiddenOccurrenceIds" :key="id">{{ titleOf(model, id) }}</EventTitle>
                                </template>
                            </MorePopover>
                        </DayHeader>
                        <DayEvents v-slot="{ segment }">
                            <Segment :segment="segment">
                                <EventTitle>{{ titleOf(model, segment.occurrenceId) }}</EventTitle>
                                <ResizeHandle edge="start" />
                                <ResizeHandle edge="end" />
                            </Segment>
                        </DayEvents>
                    </Day>
                </Days>
                <Selection />
                <DragPreview />
            </Week>
        </Weeks>
    </DayGrid>
    <List v-else-if="view.type === 'list'" v-slot="{ empty }">
        <Empty v-if="empty" />
        <ListDays v-else v-slot="{ day }">
            <ListHeading :key="`${day.date}-heading`"><DayText :date="day.date" :format="LONG_DAY" /></ListHeading>
            <ListDay :key="day.date" :day="day" v-slot="{ item }">
                <ListEvent :item="item">
                    <EventTime>{{ item.allDay ? "All day" : timesOf(model, item.occurrenceId) }}</EventTime>
                    <EventTitle>{{ titleOf(model, item.occurrenceId) }}</EventTitle>
                </ListEvent>
            </ListDay>
        </ListDays>
    </List>
    <TimeGrid v-else :aria-label="view.type === 'day' ? 'Day' : 'Week'">
        <ColumnHeaders v-slot="{ date }">
            <ColumnHeader :date="date"><DayText :date="date" /></ColumnHeader>
        </ColumnHeaders>
        <AllDayRow>
            <AllDayLabel />
            <Days v-slot="{ day }">
                <Day :day="day">
                    <DayEvents v-slot="{ segment }">
                        <Segment :segment="segment">
                            <EventTitle>{{ titleOf(model, segment.occurrenceId) }}</EventTitle>
                            <ResizeHandle edge="start" />
                            <ResizeHandle edge="end" />
                        </Segment>
                    </DayEvents>
                    <MorePopover>
                        <template #content="state">
                            <ListHeading><DayText :date="state.date" :format="LONG_DAY" /></ListHeading>
                            <EventTitle v-for="id in state.hiddenOccurrenceIds" :key="id">{{ titleOf(model, id) }}</EventTitle>
                        </template>
                    </MorePopover>
                </Day>
            </Days>
            <Selection />
            <DragPreview />
        </AllDayRow>
        <Scroller ref="scroller">
            <Body>
                <SlotRows v-slot="{ slot }">
                    <SlotRow :slot="slot">
                        <SlotLabel><SlotTime v-if="slot.time.endsWith(':00')" :time="slot.time" /></SlotLabel>
                        <Slots v-slot="{ column }">
                            <Slot :date="column.date" />
                        </Slots>
                    </SlotRow>
                </SlotRows>
                <Columns v-slot="{ column }">
                    <Column :column="column">
                        <ColumnEvents v-slot="{ segment }">
                            <TimeEvent :segment="segment">
                                <EventTitle>{{ titleOf(model, segment.occurrenceId) }}</EventTitle>
                                <EventTime>{{ timesOf(model, segment.occurrenceId) }}</EventTime>
                                <ResizeHandle edge="start" />
                                <ResizeHandle edge="end" />
                            </TimeEvent>
                        </ColumnEvents>
                        <NowIndicator />
                        <Selection />
                        <DragPreview />
                    </Column>
                </Columns>
            </Body>
        </Scroller>
    </TimeGrid>
</template>
