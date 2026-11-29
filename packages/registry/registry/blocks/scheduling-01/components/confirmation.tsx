"use client";

import { CalendarCheckIcon } from "lucide-react";
import { Clickable } from "#/atoms/clickable";
import { Text } from "#/atoms/text";
import {
    type Guest,
    HOST,
    type Slot,
    TIME_ZONES,
    whenIn,
} from "#/blocks/scheduling-01/data";
import { FeaturedIcon } from "#/ui/featured-icon";

// The last stage: the booking summed up (what, with whom, when in the
// guest's zone, where the invitation goes, their notes), and a way to book
// another time.
export function Confirmation({
    guest,
    slot,
    zone,
    onRestart,
}: {
    guest: Guest;
    slot: Slot;
    zone: string;
    onRestart: () => void;
}) {
    const label = TIME_ZONES.find((z) => z.id === zone)?.label ?? zone;
    const rows: [string, string][] = [
        ["What", `${HOST.meeting}, ${HOST.minutes} minutes`],
        ["With", HOST.name],
        ["When", `${whenIn(slot, zone)} (${label})`],
        ["Invitation to", guest.email.trim()],
    ];
    if (guest.notes.trim()) rows.push(["Notes", guest.notes.trim()]);
    return (
        <div className="flex flex-col items-center gap-4 py-6 text-center">
            <FeaturedIcon className="palette-green size-12">
                <CalendarCheckIcon />
            </FeaturedIcon>
            <div className="flex flex-col gap-1">
                <Text.Heading
                    as="h2"
                    data-stage-heading="done"
                    tabIndex={-1}
                    className="outline-none"
                >
                    You are booked, {guest.name.trim().split(/\s+/)[0]}
                </Text.Heading>
                <p className="text-sm text-palette-accent/85">
                    A calendar invitation is on its way.
                </p>
            </div>
            <dl className="grid w-full max-w-md grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-start text-sm">
                {rows.map(([term, value]) => (
                    <div key={term} className="contents">
                        <dt className="text-palette-accent/85">{term}</dt>
                        <dd className="min-w-0 break-words font-medium">
                            {value}
                        </dd>
                    </div>
                ))}
            </dl>
            <Clickable.Button variant="outline" onClick={onRestart}>
                Book another time
            </Clickable.Button>
        </div>
    );
}
