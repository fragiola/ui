"use client";

import {
    type AnyTypes,
    type CalendarModel,
    type CalendarTypes,
    type MoreState,
    type RootProps,
    resolveTimeZone,
    type Segment as SegmentLayout,
    type TimeSegment,
    useCalendar,
    useCalendarView,
    useDayHeader,
    useSlotLabel,
} from "@fragiola/calendar-react";
import { dragAndDrop } from "@fragiola/calendar-react/drag-and-drop";
import { nowIndicator } from "@fragiola/calendar-react/now-indicator";
import { resize } from "@fragiola/calendar-react/resize";
import { selection } from "@fragiola/calendar-react/selection";
import * as React from "react";
import { ButtonGroup } from "#/ui/button-group";
import {
    Next,
    Previous,
    Title,
    Today,
    Toolbar,
    type ViewOption,
    ViewSwitch,
} from "../controls";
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
    Root,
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

// EventCalendar.Template.Simple — a whole event calendar in one line, from
// its events:
//
//   const EVENTS = [
//       { id: "standup", title: "Stand-up", allDay: false,
//         start: "2026-12-07T09:00:00-03:00", end: "2026-12-07T09:15:00-03:00" },
//       { id: "offsite", title: "Offsite", allDay: true,
//         start: "2026-12-10", end: "2026-12-12" },
//   ];
//   <EventCalendar.Template.Simple defaultEvents={EVENTS} defaultView="week" />
//
// The toolbar (the view's title, Today, Previous and Next, the view switch)
// above the view shown: a month (the weekdays, each day's number and its
// events, "+N more" opening the day's hidden events), a week or a day (the
// days' headers, the all-day row, the slot rows with their hours and the
// timed events over them, the current time, opened at 08:00) or a list
// (each day's heading and its events). Every event shows its title, a timed
// one its time too, and can be moved and resized; a range of days or slots
// can be selected. Its features: selection, drag and drop, resize and the
// now indicator. It is assembled from the `EventCalendar.*` parts and
// nothing else: a calendar that outgrows it (an event's palette per
// calendar, an editor, week numbers, events from a server) copies this file
// and edits the parts. Other templates are examples to copy, never registry
// code.
//
// The model: the Root makes it from `defaultEvents`, `defaultView` and
// `defaultDate`, read once at mount — or controlled `events`, `view` and
// `date` with their `on*Change`, `settings` (a day shows two events and "+N more":
// `dayMaxEvents: 2` unless given), the engine's callbacks
// (`onEventClick`, `onSelect`, `onEventDrop`, …) and every other Root prop
// are forwarded. `views` picks the view switch's views.
//
// The template rules (the same as Input.Template.Simple):
// 1. No style of its own — no class, no tv(), nothing beyond the parts.
// 2. No appearance props: an event's palette is the parts' className,
//    in a copy of this file.
// 3. One `className`, on the Root; the props stay flat and few.

const FEATURES = [
    selection(),
    dragAndDrop(),
    resize(),
    nowIndicator(),
] as const;

type Features = typeof FEATURES;

type TemplateSimpleProps<T extends CalendarTypes = AnyTypes> = Omit<
    RootProps<T, Features>,
    "children" | "model" | "features" | "render"
> & {
    /** the views the switch offers, in order (default Month, Week, Day, List) */
    views?: readonly ViewOption[] | undefined;
};

function TemplateSimple<T extends CalendarTypes = AnyTypes>({
    settings,
    views,
    className,
    ...props
}: TemplateSimpleProps<T>) {
    const withLimit = React.useMemo(
        () => ({ dayMaxEvents: 2, ...settings }),
        [settings],
    );
    return (
        <Root<T, Features>
            features={FEATURES}
            settings={withLimit}
            className={className}
            {...props}
        >
            <Toolbar>
                <Title />
                <Today />
                <ButtonGroup.Root>
                    <Previous />
                    <Next />
                </ButtonGroup.Root>
                <ViewSwitch views={views} />
            </Toolbar>
            <View />
        </Root>
    );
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
        <DayGrid aria-label="Month">
            <ColumnHeaders>{(date) => <Weekday date={date} />}</ColumnHeaders>
            <Weeks>
                {(week) => (
                    <Week week={week}>
                        <Days>
                            {(day) => (
                                <Day day={day}>
                                    <DayHeader>
                                        <DayNumber day={day} />
                                        <MorePopover
                                            content={(state) => (
                                                <HiddenEvents state={state} />
                                            )}
                                        />
                                    </DayHeader>
                                    <DayEvents>
                                        {(segment) => (
                                            <DayEvent segment={segment} />
                                        )}
                                    </DayEvents>
                                </Day>
                            )}
                        </Days>
                        <Selection />
                        <DragPreview />
                    </Week>
                )}
            </Weeks>
        </DayGrid>
    );
}

function Weekday({ date }: { date: string }) {
    const parts = useDayHeader(date, { weekday: "short" });
    return <ColumnHeader date={date}>{text(parts)}</ColumnHeader>;
}

// What "+N more" opens: the day, then its hidden events' titles.
function HiddenEvents({ state }: { state: MoreState }) {
    const { model } = useCalendar();
    const parts = useDayHeader(state.date, {
        weekday: "long",
        month: "long",
        day: "numeric",
    });
    return (
        <>
            <ListHeading>{text(parts)}</ListHeading>
            {state.hiddenOccurrenceIds.map((id) => (
                <EventTitle key={id}>{titleOf(model, id)}</EventTitle>
            ))}
        </>
    );
}

// An event in a day grid (a month's row, the all-day row): its title, and
// a handle on each edge.
function DayEvent({ segment }: { segment: SegmentLayout }) {
    const { model } = useCalendar();
    return (
        <Segment segment={segment}>
            <EventTitle>{titleOf(model, segment.occurrenceId)}</EventTitle>
            <ResizeHandle edge="start" />
            <ResizeHandle edge="end" />
        </Segment>
    );
}

// ─── Week and day ───────────────────────────────────────────────────────────

function TimeGridView({ label }: { label: string }) {
    return (
        <TimeGrid aria-label={label}>
            <ColumnHeaders>
                {(date) => <DayColumnHeader date={date} />}
            </ColumnHeaders>
            <AllDayRow>
                <AllDayLabel />
                <Days>
                    {(day) => (
                        <Day day={day}>
                            <DayEvents>
                                {(segment) => <DayEvent segment={segment} />}
                            </DayEvents>
                            <MorePopover
                                content={(state) => (
                                    <HiddenEvents state={state} />
                                )}
                            />
                        </Day>
                    )}
                </Days>
                <Selection />
                <DragPreview />
            </AllDayRow>
            <Scroller ref={scrollToMorning}>
                <Body>
                    <SlotRows>
                        {(slot) => (
                            <SlotRow slot={slot}>
                                <SlotLabel>
                                    {slot.time.endsWith(":00") ? (
                                        <SlotTime time={slot.time} />
                                    ) : null}
                                </SlotLabel>
                                <Slots>
                                    {(column) => <Slot date={column.date} />}
                                </Slots>
                            </SlotRow>
                        )}
                    </SlotRows>
                    <Columns>
                        {(column) => (
                            <Column column={column}>
                                <ColumnEvents>
                                    {(segment) => (
                                        <TimedEvent segment={segment} />
                                    )}
                                </ColumnEvents>
                                <NowIndicator />
                                <Selection />
                                <DragPreview />
                            </Column>
                        )}
                    </Columns>
                </Body>
            </Scroller>
        </TimeGrid>
    );
}

// Opens the time grid at 08:00 (the scroll position is the app's).
function scrollToMorning(element: HTMLElement | null) {
    const eight = element?.querySelector<HTMLElement>('[data-time="08:00"]');
    if (element && eight) element.scrollTop = eight.offsetTop - 8;
}

function DayColumnHeader({ date }: { date: string }) {
    const parts = useDayHeader(date);
    return <ColumnHeader date={date}>{text(parts)}</ColumnHeader>;
}

function SlotTime({ time }: { time: string }) {
    const parts = useSlotLabel(time, { hour: "numeric" });
    return text(parts);
}

// A timed event: its title above its time, a handle at each end.
function TimedEvent({ segment }: { segment: TimeSegment }) {
    const { model } = useCalendar();
    return (
        <TimeEvent segment={segment}>
            <EventTitle>{titleOf(model, segment.occurrenceId)}</EventTitle>
            <EventTime>{timesOf(model, segment.occurrenceId)}</EventTime>
            <ResizeHandle edge="start" />
            <ResizeHandle edge="end" />
        </TimeEvent>
    );
}

// ─── List ───────────────────────────────────────────────────────────────────

function ListView() {
    const { model } = useCalendar();
    return (
        <List>
            {({ empty }) =>
                empty ? (
                    <Empty />
                ) : (
                    <ListDays>
                        {(day) => (
                            <React.Fragment key={day.date}>
                                <DayHeading date={day.date} />
                                <ListDay day={day}>
                                    {(item) => (
                                        <ListEvent item={item}>
                                            <EventTime>
                                                {item.allDay
                                                    ? "All day"
                                                    : timesOf(
                                                          model,
                                                          item.occurrenceId,
                                                      )}
                                            </EventTime>
                                            <EventTitle>
                                                {titleOf(
                                                    model,
                                                    item.occurrenceId,
                                                )}
                                            </EventTitle>
                                        </ListEvent>
                                    )}
                                </ListDay>
                            </React.Fragment>
                        )}
                    </ListDays>
                )
            }
        </List>
    );
}

function DayHeading({ date }: { date: string }) {
    const parts = useDayHeader(date, {
        weekday: "long",
        month: "long",
        day: "numeric",
    });
    return <ListHeading>{text(parts)}</ListHeading>;
}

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

export { TemplateSimple, type TemplateSimpleProps };
