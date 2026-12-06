"use client";

import { useId } from "react";
import { Text } from "#/atoms/text";
import { CALENDARS, type PlainDate } from "#/blocks/scheduling-02/data";
import { Calendar } from "#/ui/calendar";
import { Checkbox } from "#/ui/checkbox";
import { Field } from "#/ui/field";
import { Kbd } from "#/ui/kbd";

// The side panel: what the block puts on top (the New event button, wide),
// a month that moves the main view to the date picked (and follows it),
// the team's calendars, each a check box in its own palette that shows or
// hides its events, and how to move events from the keyboard. Narrow, the
// same panel is the Calendars drawer's body.
export function CalendarSidebar({
    date,
    visible,
    onDateChange,
    onVisibleChange,
    children,
}: {
    date: PlainDate;
    visible: Record<string, boolean>;
    onDateChange: (date: PlainDate) => void;
    onVisibleChange: (calendarId: string, visible: boolean) => void;
    children?: React.ReactNode;
}) {
    const id = useId();
    return (
        <div className="flex flex-col gap-6">
            {children}
            <Calendar.Template.Simple
                aria-label="Go to date"
                firstDayOfWeek={1}
                className="self-center"
                value={date}
                onValueChange={(next) => {
                    if (next) onDateChange(next);
                }}
            />
            <section
                aria-labelledby={`${id}-calendars`}
                className="flex flex-col gap-3"
            >
                <Text.Heading
                    as="h2"
                    id={`${id}-calendars`}
                    className="text-sm font-medium"
                >
                    Team calendars
                </Text.Heading>
                <ul className="flex flex-col gap-2.5">
                    {CALENDARS.map((calendar) => (
                        <li key={calendar.id}>
                            <Field.ChoiceRoot>
                                <Checkbox.Root
                                    id={`${id}-${calendar.id}`}
                                    className={calendar.palette}
                                    checked={visible[calendar.id] ?? true}
                                    onCheckedChange={(checked) =>
                                        onVisibleChange(calendar.id, checked)
                                    }
                                >
                                    <Checkbox.Indicator />
                                </Checkbox.Root>
                                <Field.Label htmlFor={`${id}-${calendar.id}`}>
                                    {calendar.title}
                                </Field.Label>
                            </Field.ChoiceRoot>
                        </li>
                    ))}
                </ul>
            </section>
            <p className="text-xs text-palette-accent/85">
                On an event, <Kbd>Space</Kbd> grabs it, the arrows move it,{" "}
                <Kbd>Shift</Kbd> and the arrows resize it and <Kbd>Enter</Kbd>{" "}
                drops it.
            </p>
        </div>
    );
}
