"use client";

import { useEffect, useRef, useState } from "react";
import { Confirmation } from "#/blocks/scheduling-01/components/confirmation";
import { DetailsForm } from "#/blocks/scheduling-01/components/details-form";
import { MeetingSummary } from "#/blocks/scheduling-01/components/meeting-summary";
import { SlotPicker } from "#/blocks/scheduling-01/components/slot-picker";
import {
    DEFAULT_ZONE,
    type Guest,
    NO_GUEST,
    type PlainDate,
    type Slot,
} from "#/blocks/scheduling-01/data";
import { cn } from "#/lib/cn";
import { Card } from "#/ui/card";

type Stage = "pick" | "details" | "done";

// Scheduling 01 — booking a meeting: the meeting beside a calendar (the
// next 60 days, weekends closed), the chosen date's time slots in the time
// zone the guest picks (some taken), then a details form (validated) and a
// confirmation that sums it up. Each stage puts the focus on its heading.
// On the fixtures in `data.ts`. Mount it in the app's booking route; it
// scrolls with the page. Narrower than 56rem the meeting goes above the
// calendar, and narrower than 42rem the slots go below it.
//
// The one prop is `className`, the palette channel (`palette-surface-blue`).
export function Scheduling01({ className }: { className?: string }) {
    const [stage, setStage] = useState<Stage>("pick");
    const [date, setDate] = useState<PlainDate | null>(null);
    const [slot, setSlot] = useState<Slot | null>(null);
    const [zone, setZone] = useState(DEFAULT_ZONE);
    const [guest, setGuest] = useState<Guest>(NO_GUEST);

    // The heading the focus goes to once the stage changed (not on mount).
    const root = useRef<HTMLDivElement>(null);
    const moved = useRef(false);
    useEffect(() => {
        if (!moved.current) return;
        root.current
            ?.querySelector<HTMLElement>(`[data-stage-heading="${stage}"]`)
            ?.focus();
    }, [stage]);
    const go = (next: Stage) => {
        moved.current = true;
        setStage(next);
    };

    return (
        <div
            ref={root}
            className={cn(
                "palette-surface @container flex min-h-full w-full flex-col items-center bg-palette-base p-4 text-palette-contrast @3xl:p-10",
                className,
            )}
        >
            <Card.Root className="w-full max-w-5xl py-0">
                <div className="flex flex-col @4xl:flex-row">
                    <MeetingSummary
                        date={date}
                        slot={stage === "pick" ? null : slot}
                        zone={zone}
                    />
                    <div className="flex min-w-0 flex-1 flex-col gap-6 p-6">
                        {stage === "pick" && (
                            <SlotPicker
                                date={date}
                                slot={slot}
                                zone={zone}
                                onDateChange={(next) => {
                                    setDate(next);
                                    setSlot(null);
                                }}
                                onSlotChange={setSlot}
                                onZoneChange={setZone}
                                onNext={() => go("details")}
                            />
                        )}
                        {stage === "details" && slot && (
                            <DetailsForm
                                guest={guest}
                                slot={slot}
                                onChange={setGuest}
                                onBack={() => go("pick")}
                                onBooked={() => go("done")}
                            />
                        )}
                        {stage === "done" && slot && (
                            <Confirmation
                                guest={guest}
                                slot={slot}
                                zone={zone}
                                onRestart={() => {
                                    setDate(null);
                                    setSlot(null);
                                    setGuest(NO_GUEST);
                                    go("pick");
                                }}
                            />
                        )}
                    </div>
                </div>
            </Card.Root>
        </div>
    );
}
