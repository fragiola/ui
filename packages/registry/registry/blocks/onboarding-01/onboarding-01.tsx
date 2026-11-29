"use client";

import { useEffect, useRef, useState } from "react";
import { DetailsStep } from "#/blocks/onboarding-01/components/details-step";
import { DoneView } from "#/blocks/onboarding-01/components/done-view";
import { InviteStep } from "#/blocks/onboarding-01/components/invite-step";
import { PlanStep } from "#/blocks/onboarding-01/components/plan-step";
import {
    detailsErrors,
    EMPTY_SETUP,
    planErrors,
    type Setup,
} from "#/blocks/onboarding-01/data";
import { cn } from "#/lib/cn";
import { Card } from "#/ui/card";
import { Steps } from "#/ui/steps";

const TITLES = ["Details", "Invite team", "Plan"];

// Onboarding 01 — a workspace setup wizard on Steps: the details (a name,
// the URL it suggests, the team's size), the team to invite (a Tags Input
// of addresses and their role), the plan, then a done view. A step moves
// on only when it is valid: Continue says what is missing under each field
// and the steps ahead stay closed. Back, and the steps already reached,
// keep every value. The focus goes to each step's heading. Mount it in the
// app's onboarding route; it scrolls with the page. Narrower than 36rem
// the steps show their numbers only.
//
// The one prop is `className`, the palette channel (`palette-surface-blue`).
export function Onboarding01({ className }: { className?: string }) {
    const [setup, setSetup] = useState<Setup>(EMPTY_SETUP);
    const [step, setStep] = useState(0);
    // The heading the focus goes to once the step changed (not on mount).
    const root = useRef<HTMLDivElement>(null);
    const moved = useRef(false);
    useEffect(() => {
        if (!moved.current) return;
        root.current
            ?.querySelector<HTMLElement>(`[data-step-heading="${step}"]`)
            ?.focus();
    }, [step]);

    const go = (next: number) => {
        moved.current = true;
        setStep(next);
    };
    const update = (patch: Partial<Setup>) =>
        setSetup((all) => ({ ...all, ...patch }));

    const valid = (index: number) =>
        index === 0
            ? Object.keys(detailsErrors(setup)).length === 0
            : index === 2
              ? Object.keys(planErrors(setup)).length === 0
              : true;

    return (
        <div
            ref={root}
            className={cn(
                "palette-surface @container flex min-h-full w-full flex-col items-center bg-palette-base p-4 text-palette-contrast @3xl:p-10",
                className,
            )}
        >
            <Card.Root className="w-full max-w-2xl">
                <Card.Header>
                    <Card.Title as="h1">Set up your workspace</Card.Title>
                    <Card.Description>
                        Three steps, and your team can start.
                    </Card.Description>
                </Card.Header>
                <Card.Content>
                    <Steps.Root
                        count={TITLES.length}
                        step={step}
                        onStepChange={go}
                        linear
                        isStepValid={valid}
                    >
                        <Steps.List aria-label="Workspace setup">
                            {TITLES.map((title, index) => (
                                <Steps.Item key={title} index={index}>
                                    <Steps.Trigger>
                                        <Steps.Indicator />
                                        <Steps.Text className="sr-only @xl:not-sr-only">
                                            <Steps.Title>{title}</Steps.Title>
                                        </Steps.Text>
                                    </Steps.Trigger>
                                    {index < TITLES.length - 1 && (
                                        <Steps.Separator />
                                    )}
                                </Steps.Item>
                            ))}
                        </Steps.List>
                        <Steps.Content index={0}>
                            <DetailsStep
                                setup={setup}
                                onChange={update}
                                onDone={() => go(1)}
                            />
                        </Steps.Content>
                        <Steps.Content index={1}>
                            <InviteStep
                                setup={setup}
                                onChange={update}
                                onDone={() => go(2)}
                            />
                        </Steps.Content>
                        <Steps.Content index={2}>
                            <PlanStep
                                setup={setup}
                                onChange={update}
                                onDone={() => go(3)}
                            />
                        </Steps.Content>
                        <Steps.CompletedContent>
                            <DoneView
                                setup={setup}
                                onRestart={() => {
                                    setSetup(EMPTY_SETUP);
                                    go(0);
                                }}
                            />
                        </Steps.CompletedContent>
                    </Steps.Root>
                </Card.Content>
            </Card.Root>
        </div>
    );
}
