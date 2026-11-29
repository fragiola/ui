"use client";

import { CalendarIcon, ClockIcon, GlobeIcon, VideoIcon } from "lucide-react";
import { Text } from "#/atoms/text";
import {
    formatDate,
    HOST,
    type PlainDate,
    type Slot,
    TIME_ZONES,
    whenIn,
} from "#/blocks/scheduling-01/data";
import { Avatar } from "#/ui/avatar";

// The meeting being booked: who with, how long, where, and the date and
// time chosen so far. The block's title is its heading. A column beside the
// booking from 56rem, above it below, divided by a line.
export function MeetingSummary({
    date,
    slot,
    zone,
}: {
    date: PlainDate | null;
    slot: Slot | null;
    zone: string;
}) {
    const label = TIME_ZONES.find((z) => z.id === zone)?.label ?? zone;
    return (
        <aside
            aria-label="Meeting"
            className="flex flex-col gap-4 border-b border-palette-line p-6 @4xl:w-72 @4xl:shrink-0 @4xl:border-e @4xl:border-b-0"
        >
            <div className="flex items-center gap-3">
                <Avatar.Root className="size-10">
                    <Avatar.Fallback aria-hidden="true">
                        {HOST.initials}
                    </Avatar.Fallback>
                </Avatar.Root>
                <div className="flex min-w-0 flex-col">
                    <span className="font-medium">{HOST.name}</span>
                    <span className="text-xs text-palette-accent/85">
                        {HOST.role}
                    </span>
                </div>
            </div>
            <Text.Heading>Book an {HOST.meeting.toLowerCase()}</Text.Heading>
            <ul className="flex flex-col gap-2 text-sm text-palette-accent/85">
                <li className="flex items-center gap-2">
                    <ClockIcon
                        aria-hidden="true"
                        className="size-icon shrink-0"
                    />
                    {HOST.minutes} minutes
                </li>
                <li className="flex items-center gap-2">
                    <VideoIcon
                        aria-hidden="true"
                        className="size-icon shrink-0"
                    />
                    {HOST.where}
                </li>
                <li className="flex items-center gap-2">
                    <GlobeIcon
                        aria-hidden="true"
                        className="size-icon shrink-0"
                    />
                    Times in {label}
                </li>
                {(slot || date) && (
                    <li className="flex items-start gap-2 font-medium text-palette-contrast">
                        <CalendarIcon
                            aria-hidden="true"
                            className="mt-0.5 size-icon shrink-0"
                        />
                        {slot ? whenIn(slot, zone) : date && formatDate(date)}
                    </li>
                )}
            </ul>
        </aside>
    );
}
