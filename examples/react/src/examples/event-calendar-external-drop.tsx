"use client";

import {
    type AnyTypes,
    type CalendarEngineEventOf,
    type CalendarEventJson,
    useCalendar,
    useCalendarRef,
    useDayHeader,
    useSlotLabel,
} from "@fragiola/calendar-react";
import { dragAndDrop } from "@fragiola/calendar-react/drag-and-drop";
import { externalDrop } from "@fragiola/calendar-react/external-drop";
import { useState } from "react";
import { EventCalendar } from "#/components/ui/event-calendar";

// Events dropped from outside (`externalDrop()`): drag a task from the
// list onto a day's slot; the preview shows where it lands, solid since it
// comes from outside, and the drop adds it as an event of its length. A
// planned task leaves the list (`onExternalDrop` says which one landed).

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

export default function EventCalendarExternalDrop() {
    const [tasks, setTasks] = useState(TASKS);
    const calendar = useCalendarRef<AnyTypes, typeof features>();
    // The event the drop added carries the task's title: that task is planned.
    const planned = (event: CalendarEngineEventOf<"external-drop">) => {
        if (!event.eventId) return;
        const title = calendar.current?.model.get("event-by", {
            id: event.eventId,
        })?.title;
        setTasks((left) => left.filter((task) => task.title !== title));
    };
    return (
        <div className="palette-surface flex w-full gap-4 bg-palette-base text-palette-contrast">
            <ul
                aria-label="Tasks"
                className="flex w-44 shrink-0 flex-col gap-2"
            >
                {tasks.map((task) => (
                    <li
                        key={task.id}
                        draggable
                        onDragStart={(event) => {
                            event.dataTransfer.setData(TASK, task.id);
                            event.dataTransfer.setData(
                                "text/plain",
                                task.title,
                            );
                            event.dataTransfer.effectAllowed = "copy";
                        }}
                        className="palette-blue cursor-grab rounded-md bg-palette-soft px-3 py-2 text-sm text-palette-accent"
                    >
                        <span className="block font-medium">{task.title}</span>
                        <span className="text-xs">{task.minutes} min</span>
                    </li>
                ))}
                {tasks.length === 0 ? (
                    <li className="text-sm text-palette-accent/85">
                        Every task is planned.
                    </li>
                ) : null}
            </ul>
            <EventCalendar.Root
                defaultEvents={EVENTS}
                defaultView="days"
                days={3}
                features={features}
                calendarRef={calendar}
                onExternalDrop={planned}
                className="h-[440px] min-w-0 flex-1"
            >
                <EventCalendar.TimeGrid aria-label="Next days">
                    <EventCalendar.ColumnHeaders>
                        {(date) => <Header date={date} />}
                    </EventCalendar.ColumnHeaders>
                    <EventCalendar.Scroller ref={scrollToMorning}>
                        <EventCalendar.Body>
                            <EventCalendar.SlotRows>
                                {(slot) => (
                                    <EventCalendar.SlotRow slot={slot}>
                                        <EventCalendar.SlotLabel>
                                            {slot.time.endsWith(":00") ? (
                                                <Hour time={slot.time} />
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
                                                <EventCalendar.TimeEvent
                                                    segment={segment}
                                                    className="palette-blue"
                                                >
                                                    {(state) => (
                                                        <Title
                                                            id={state.eventId}
                                                        />
                                                    )}
                                                </EventCalendar.TimeEvent>
                                            )}
                                        </EventCalendar.ColumnEvents>
                                        <EventCalendar.DragPreview />
                                    </EventCalendar.Column>
                                )}
                            </EventCalendar.Columns>
                        </EventCalendar.Body>
                    </EventCalendar.Scroller>
                </EventCalendar.TimeGrid>
            </EventCalendar.Root>
        </div>
    );
}

function scrollToMorning(element: HTMLElement | null) {
    const nine = element?.querySelector<HTMLElement>('[data-time="09:00"]');
    if (element && nine) element.scrollTop = nine.offsetTop - 8;
}

function Header({ date }: { date: string }) {
    const parts = useDayHeader(date);
    return (
        <EventCalendar.ColumnHeader date={date}>
            {parts.map((part) => part.value).join("")}
        </EventCalendar.ColumnHeader>
    );
}

function Hour({ time }: { time: string }) {
    const parts = useSlotLabel(time, { hour: "numeric" });
    return parts.map((part) => part.value).join("");
}

// An event's title (model data: the package renders none).
function Title({ id }: { id: string }) {
    const { model } = useCalendar();
    return (
        <EventCalendar.EventTitle>
            {model.get("event-by", { id })?.title}
        </EventCalendar.EventTitle>
    );
}
