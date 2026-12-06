"use client";

import {
    type CalendarEngineEventOf,
    type EventState,
    type MoreState,
    type Segment,
    type TimeSegment,
    useCalendar,
    useCalendarView,
    useDayHeader,
    useSlotLabel,
} from "@fragiola/calendar-react";
import { RepeatIcon } from "lucide-react";
import * as React from "react";
import {
    type FEATURES,
    paletteOf,
    type TeamCalendarModel,
    timesOf,
    titleOf,
} from "#/blocks/scheduling-02/data";
import { ButtonGroup } from "#/ui/button-group";
import { EventCalendar } from "#/ui/event-calendar";

type Features = typeof FEATURES;
type Model = TeamCalendarModel;

// The calendar: the toolbar (the range's title, Today, Previous and Next,
// Month, Week, Day and List) above the view shown, composed from the Event
// Calendar's parts so that each event wears its calendar's palette and a
// recurring one a repeat mark. Every gesture is the package's: select a
// span of days or slots, drag an event or pull an edge; on the keyboard,
// Space grabs the focused event, the arrows move it (Shift and the arrows
// resize it) and Enter drops it. What it does with them is the block's
// (`on*` props).
export function TeamCalendarView({
    model,
    onEventClick,
    onSelect,
    onEventDrop,
    onAnnounce,
}: {
    model: Model;
    onEventClick: (event: CalendarEngineEventOf<"event-click">) => void;
    onSelect: (event: CalendarEngineEventOf<"select">) => void;
    onEventDrop: (event: CalendarEngineEventOf<"drop">) => void;
    onAnnounce: (event: CalendarEngineEventOf<"announce">) => void;
}) {
    return (
        <EventCalendar.Root<
            { events: Record<string, unknown>; calendar: unknown },
            Features
        >
            model={model}
            onEventClick={onEventClick}
            onSelect={onSelect}
            onEventDrop={onEventDrop}
            onAnnounce={onAnnounce}
            className="h-auto min-h-0 flex-1"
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
            <View />
        </EventCalendar.Root>
    );
}

const palette = (state: EventState) => paletteOf(state.calendarId) ?? "";

function useModel() {
    return useCalendar<
        { events: Record<string, unknown>; calendar: unknown },
        Features
    >().model;
}

// The grid of the view shown.
function View() {
    const { type } = useCalendarView();
    if (type === "month") return <MonthGrid />;
    if (type === "list") return <ListView />;
    return <TimeGridView label={type === "day" ? "Day" : "Week"} />;
}

// ─── Month ──────────────────────────────────────────────────────────────────

function MonthGrid() {
    return (
        <EventCalendar.DayGrid aria-label="Month">
            <EventCalendar.ColumnHeaders>
                {(date) => <Weekday date={date} />}
            </EventCalendar.ColumnHeaders>
            <EventCalendar.Weeks>
                {(week) => (
                    <EventCalendar.Week week={week}>
                        <EventCalendar.Days>
                            {(day) => (
                                <EventCalendar.Day day={day}>
                                    <EventCalendar.DayHeader>
                                        <EventCalendar.DayNumber day={day} />
                                        <EventCalendar.MorePopover
                                            content={(state) => (
                                                <HiddenEvents state={state} />
                                            )}
                                        />
                                    </EventCalendar.DayHeader>
                                    <EventCalendar.DayEvents>
                                        {(segment) => (
                                            <DayEvent segment={segment} />
                                        )}
                                    </EventCalendar.DayEvents>
                                </EventCalendar.Day>
                            )}
                        </EventCalendar.Days>
                        <EventCalendar.Selection />
                        <EventCalendar.DragPreview />
                    </EventCalendar.Week>
                )}
            </EventCalendar.Weeks>
        </EventCalendar.DayGrid>
    );
}

function Weekday({ date }: { date: string }) {
    const parts = useDayHeader(date, { weekday: "short" });
    return (
        <EventCalendar.ColumnHeader date={date}>
            {text(parts)}
        </EventCalendar.ColumnHeader>
    );
}

// What "+N more" opens: the day, then its hidden events' titles.
function HiddenEvents({ state }: { state: MoreState }) {
    const model = useModel();
    const parts = useDayHeader(state.date, {
        weekday: "long",
        month: "long",
        day: "numeric",
    });
    return (
        <>
            <EventCalendar.ListHeading>{text(parts)}</EventCalendar.ListHeading>
            {state.hiddenOccurrenceIds.map((id) => (
                <EventCalendar.EventTitle key={id}>
                    {titleOf(model, id)}
                </EventCalendar.EventTitle>
            ))}
        </>
    );
}

// A recurring event's mark, beside its title.
function Repeats({ eventId }: { eventId: string }) {
    const model = useModel();
    if (!model.is("event-recurring", { eventId })) return null;
    return (
        <RepeatIcon aria-label="Repeats" className="size-icon-xs shrink-0" />
    );
}

// An event in a day grid (a month's row, the all-day row): its title, its
// repeat mark, a handle on each edge.
function DayEvent({ segment }: { segment: Segment }) {
    const model = useModel();
    return (
        <EventCalendar.Segment segment={segment} className={palette}>
            <Repeats eventId={segment.eventId} />
            <EventCalendar.EventTitle>
                {titleOf(model, segment.occurrenceId)}
            </EventCalendar.EventTitle>
            <EventCalendar.ResizeHandle edge="start" />
            <EventCalendar.ResizeHandle edge="end" />
        </EventCalendar.Segment>
    );
}

// ─── Week and day ───────────────────────────────────────────────────────────

function TimeGridView({ label }: { label: string }) {
    return (
        <EventCalendar.TimeGrid aria-label={label}>
            <EventCalendar.ColumnHeaders>
                {(date) => <DayColumnHeader date={date} />}
            </EventCalendar.ColumnHeaders>
            <EventCalendar.AllDayRow>
                <EventCalendar.AllDayLabel />
                <EventCalendar.Days>
                    {(day) => (
                        <EventCalendar.Day day={day}>
                            <EventCalendar.DayEvents>
                                {(segment) => <DayEvent segment={segment} />}
                            </EventCalendar.DayEvents>
                            <EventCalendar.MorePopover
                                content={(state) => (
                                    <HiddenEvents state={state} />
                                )}
                            />
                        </EventCalendar.Day>
                    )}
                </EventCalendar.Days>
                <EventCalendar.Selection />
                <EventCalendar.DragPreview />
            </EventCalendar.AllDayRow>
            <EventCalendar.Scroller ref={scrollToMorning}>
                <EventCalendar.Body>
                    <EventCalendar.SlotRows>
                        {(slot) => (
                            <EventCalendar.SlotRow slot={slot}>
                                <EventCalendar.SlotLabel>
                                    {slot.time.endsWith(":00") ? (
                                        <SlotTime time={slot.time} />
                                    ) : null}
                                </EventCalendar.SlotLabel>
                                <EventCalendar.Slots>
                                    {(column) => (
                                        <EventCalendar.Slot
                                            date={column.date}
                                        />
                                    )}
                                </EventCalendar.Slots>
                            </EventCalendar.SlotRow>
                        )}
                    </EventCalendar.SlotRows>
                    <EventCalendar.Columns>
                        {(column) => (
                            <EventCalendar.Column column={column}>
                                <EventCalendar.ColumnEvents>
                                    {(segment) => (
                                        <TimedEvent segment={segment} />
                                    )}
                                </EventCalendar.ColumnEvents>
                                <EventCalendar.NowIndicator />
                                <EventCalendar.Selection />
                                <EventCalendar.DragPreview>
                                    {({ preview }) => (
                                        <EventCalendar.EventTime>
                                            {timesOf(
                                                preview.start,
                                                preview.end,
                                            )}
                                        </EventCalendar.EventTime>
                                    )}
                                </EventCalendar.DragPreview>
                            </EventCalendar.Column>
                        )}
                    </EventCalendar.Columns>
                </EventCalendar.Body>
            </EventCalendar.Scroller>
        </EventCalendar.TimeGrid>
    );
}

// Opens the time grid at 08:00 (the scroll position is the app's).
function scrollToMorning(element: HTMLElement | null) {
    const eight = element?.querySelector<HTMLElement>('[data-time="08:00"]');
    if (element && eight) element.scrollTop = eight.offsetTop - 8;
}

function DayColumnHeader({ date }: { date: string }) {
    const parts = useDayHeader(date);
    return (
        <EventCalendar.ColumnHeader date={date}>
            {text(parts)}
        </EventCalendar.ColumnHeader>
    );
}

function SlotTime({ time }: { time: string }) {
    const parts = useSlotLabel(time, { hour: "numeric" });
    return text(parts);
}

// A timed event: its title (and repeat mark) above its start, a handle at
// each end.
function TimedEvent({ segment }: { segment: TimeSegment }) {
    const model = useModel();
    const occurrence = model.get("occurrence-by", {
        id: segment.occurrenceId,
    });
    const start = occurrence ? START.format(Date.parse(occurrence.start)) : "";
    const short =
        !occurrence ||
        Date.parse(occurrence.end) - Date.parse(occurrence.start) < 45 * 60_000;
    return (
        <EventCalendar.TimeEvent segment={segment} className={palette}>
            <span className="flex min-w-0 items-center gap-1">
                <Repeats eventId={segment.eventId} />
                <EventCalendar.EventTitle>
                    {titleOf(model, segment.occurrenceId)}
                </EventCalendar.EventTitle>
            </span>
            {/* Under 45 minutes a chip has room for its title only: its time
                is still read out. */}
            {short ? (
                <span className="sr-only">, {start}</span>
            ) : (
                <EventCalendar.EventTime>{start}</EventCalendar.EventTime>
            )}
            <EventCalendar.ResizeHandle edge="start" />
            <EventCalendar.ResizeHandle edge="end" />
        </EventCalendar.TimeEvent>
    );
}

// ─── List ───────────────────────────────────────────────────────────────────

function ListView() {
    const model = useModel();
    return (
        <EventCalendar.List>
            {({ empty }) =>
                empty ? (
                    <EventCalendar.Empty />
                ) : (
                    <EventCalendar.ListDays>
                        {(day) => (
                            <React.Fragment key={day.date}>
                                <DayHeading date={day.date} />
                                <EventCalendar.ListDay day={day}>
                                    {(item) => (
                                        <EventCalendar.ListEvent
                                            item={item}
                                            className={palette}
                                        >
                                            <EventCalendar.EventTime>
                                                {item.allDay
                                                    ? "All day"
                                                    : occurrenceTimes(
                                                          model,
                                                          item.occurrenceId,
                                                      )}
                                            </EventCalendar.EventTime>
                                            <Repeats eventId={item.eventId} />
                                            <EventCalendar.EventTitle>
                                                {titleOf(
                                                    model,
                                                    item.occurrenceId,
                                                )}
                                            </EventCalendar.EventTitle>
                                        </EventCalendar.ListEvent>
                                    )}
                                </EventCalendar.ListDay>
                            </React.Fragment>
                        )}
                    </EventCalendar.ListDays>
                )
            }
        </EventCalendar.List>
    );
}

function DayHeading({ date }: { date: string }) {
    const parts = useDayHeader(date, {
        weekday: "long",
        month: "long",
        day: "numeric",
    });
    return <EventCalendar.ListHeading>{text(parts)}</EventCalendar.ListHeading>;
}

/** An occurrence's start and end times (`9:30 – 10:00 AM`). */
function occurrenceTimes(model: Model, occurrenceId: string): string {
    const occurrence = model.get("occurrence-by", { id: occurrenceId });
    return occurrence ? timesOf(occurrence.start, occurrence.end) : "";
}

const START = new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
});

/** `Intl` parts as one string. */
function text(parts: readonly { value: string }[]): string {
    return parts.map((part) => part.value).join("");
}
