"use client";

import type {
    CalendarEventJson,
    CalendarSettingsJson,
} from "@fragiola/calendar-react";
import { useMemo, useState } from "react";
import { EventCalendar } from "#/components/ui/event-calendar";
import { Field } from "#/components/ui/field";
import { Select } from "#/components/ui/select";

// A time zone switch: the calendar shows its events in the zone picked
// (the `timeZone` setting), so a call fixed in São Paulo moves across the
// grid as the zone changes, and so do its times. Template.Simple takes the
// settings; the Select is the registry's.

const ZONES = {
    "America/Sao_Paulo": "São Paulo",
    "America/New_York": "New York",
    "Europe/Lisbon": "Lisbon",
    "Asia/Tokyo": "Tokyo",
};

type Zone = keyof typeof ZONES;

// A wall-clock time in São Paulo (UTC−3) on a day of this week, Monday first.
function saoPaulo(offset: number, time: string): string {
    // Today's date in São Paulo, the calendar's opening zone (not the
    // browser's): near midnight UTC the two are on different days, and the
    // week the calendar opens on would not hold the events.
    const [year = 0, month = 1, date = 1] = new Intl.DateTimeFormat("en-CA", {
        timeZone: "America/Sao_Paulo",
    })
        .format(new Date())
        .split("-")
        .map(Number);
    const today = new Date(Date.UTC(year, month - 1, date));
    const day = new Date(
        Date.UTC(
            year,
            month - 1,
            date - ((today.getUTCDay() + 6) % 7) + offset,
        ),
    );
    return `${day.toISOString().slice(0, 10)}T${time}:00-03:00`;
}

const EVENTS: CalendarEventJson[] = [
    {
        id: "sync",
        title: "Global sync",
        allDay: false,
        start: saoPaulo(1, "09:00"),
        end: saoPaulo(1, "10:00"),
    },
    {
        id: "review",
        title: "Quarterly review",
        allDay: false,
        start: saoPaulo(2, "14:00"),
        end: saoPaulo(2, "15:30"),
    },
    {
        id: "handoff",
        title: "Handoff",
        allDay: false,
        start: saoPaulo(3, "18:00"),
        end: saoPaulo(3, "18:30"),
    },
];

export default function EventCalendarTimeZones() {
    const [zone, setZone] = useState<Zone>("America/Sao_Paulo");
    const settings = useMemo<CalendarSettingsJson>(
        () => ({ timeZone: zone, firstDayOfWeek: 1 }),
        [zone],
    );
    return (
        <div className="palette-surface flex w-full flex-col gap-4 bg-palette-base text-palette-contrast">
            <Field.Root className="w-48">
                <Field.Label>Time zone</Field.Label>
                <Select.Root
                    items={ZONES}
                    value={zone}
                    onValueChange={(value) => {
                        if (value) setZone(value as Zone);
                    }}
                >
                    <Select.Trigger>
                        <Select.Value />
                    </Select.Trigger>
                    <Select.Content>
                        {Object.entries(ZONES).map(([value, label]) => (
                            <Select.Item key={value} value={value}>
                                {label}
                            </Select.Item>
                        ))}
                    </Select.Content>
                </Select.Root>
            </Field.Root>
            <EventCalendar.Template.Simple
                defaultEvents={EVENTS}
                defaultView="week"
                settings={settings}
                views={[
                    { view: "week", label: "Week" },
                    { view: "day", label: "Day" },
                ]}
                className="h-[480px]"
            />
        </div>
    );
}
