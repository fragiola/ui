"use client";

import { useId } from "react";
import { Clickable } from "#/atoms/clickable";
import { Text } from "#/atoms/text";
import {
    formatDate,
    isClosed,
    LAST_DAY,
    type PlainDate,
    type Slot,
    slotsOn,
    TIME_ZONES,
    TODAY,
    timeIn,
} from "#/blocks/scheduling-01/data";
import { Calendar } from "#/ui/calendar";
import { Field } from "#/ui/field";
import { Listbox } from "#/ui/listbox";
import { Select } from "#/ui/select";

const ZONE_ITEMS = Object.fromEntries(
    TIME_ZONES.map((zone) => [zone.id, zone.label]),
);

// The first stage: a date in the calendar (from today to 60 days ahead,
// weekends closed), its slots in the chosen time zone (a taken one is
// disabled), and Next once a slot is chosen. Changing the zone rewrites
// the times, never the slot.
export function SlotPicker({
    date,
    slot,
    zone,
    onDateChange,
    onSlotChange,
    onZoneChange,
    onNext,
}: {
    date: PlainDate | null;
    slot: Slot | null;
    zone: string;
    onDateChange: (date: PlainDate | null) => void;
    onSlotChange: (slot: Slot | null) => void;
    onZoneChange: (zone: string) => void;
    onNext: () => void;
}) {
    const id = useId();
    const slots = date ? slotsOn(date) : [];
    return (
        <>
            <Text.Heading
                as="h2"
                data-stage-heading="pick"
                tabIndex={-1}
                className="outline-none"
            >
                Pick a date and time
            </Text.Heading>
            <div className="flex flex-col gap-6 @2xl:flex-row">
                <Calendar.Template.Simple
                    className="self-center @2xl:self-start"
                    value={date}
                    onValueChange={onDateChange}
                    min={TODAY}
                    max={LAST_DAY}
                    isDateUnavailable={isClosed}
                />
                <div className="flex min-w-0 flex-1 flex-col gap-4">
                    <Field.Root>
                        <Field.Label id={`${id}-zone`}>Time zone</Field.Label>
                        <Select.Root
                            items={ZONE_ITEMS}
                            value={zone}
                            onValueChange={(next) => onZoneChange(String(next))}
                        >
                            <Select.Trigger
                                aria-labelledby={`${id}-zone`}
                                className="w-full"
                            >
                                <Select.Value />
                            </Select.Trigger>
                            <Select.Content>
                                {TIME_ZONES.map((option) => (
                                    <Select.Item
                                        key={option.id}
                                        value={option.id}
                                    >
                                        {option.label}
                                    </Select.Item>
                                ))}
                            </Select.Content>
                        </Select.Root>
                    </Field.Root>
                    {date ? (
                        <Field.Root>
                            <Field.Label id={`${id}-slots`}>
                                {formatDate(date)}
                            </Field.Label>
                            <Listbox.Root
                                aria-labelledby={`${id}-slots`}
                                value={slot?.id ?? null}
                                onValueChange={(value: string | null) =>
                                    onSlotChange(
                                        slots.find((s) => s.id === value) ??
                                            null,
                                    )
                                }
                                className="max-h-64"
                            >
                                {slots.map((option) => (
                                    <Listbox.Item
                                        key={option.id}
                                        value={option.id}
                                        disabled={option.taken}
                                    >
                                        {timeIn(option, zone, date)}
                                        {option.taken && (
                                            <span className="ms-auto text-xs">
                                                Taken
                                            </span>
                                        )}
                                    </Listbox.Item>
                                ))}
                            </Listbox.Root>
                        </Field.Root>
                    ) : (
                        <p className="text-sm text-palette-accent/85">
                            Pick a date to see its times.
                        </p>
                    )}
                    <Clickable.Button
                        className="palette-neutral self-end"
                        disabled={!slot}
                        onClick={onNext}
                    >
                        Next
                    </Clickable.Button>
                </div>
            </div>
        </>
    );
}
