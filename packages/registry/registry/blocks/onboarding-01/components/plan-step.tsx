"use client";

import { type FormEvent, useId, useState } from "react";
import { Clickable } from "#/atoms/clickable";
import { Text } from "#/atoms/text";
import { StepHeading } from "#/blocks/onboarding-01/components/step-heading";
import {
    createWorkspace,
    PLANS,
    planErrors,
    type Setup,
} from "#/blocks/onboarding-01/data";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";
import { Form } from "#/ui/form";
import { Radio, RadioGroup } from "#/ui/radio";
import { Spinner } from "#/ui/spinner";
import { Steps } from "#/ui/steps";

// A plan card is a label around its radio: a press anywhere on it chooses
// the plan, and the chosen one takes the `ring` border.
const card = cn(
    foundation.panel(),
    "flex cursor-pointer items-start gap-3 p-4 transition-colors duration-150 has-data-checked:border-palette-ring",
);

// The last step: the plan to start on, one radio card each. Create
// workspace asks for a plan when none is chosen (the focus on the plans),
// then waits on `createWorkspace` and calls `onDone`.
export function PlanStep({
    setup,
    onChange,
    onDone,
}: {
    setup: Setup;
    onChange: (patch: Partial<Setup>) => void;
    onDone: () => void;
}) {
    const id = useId();
    const [error, setError] = useState<string>();
    const [pending, setPending] = useState(false);

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (pending) return;
        const found = planErrors(setup).plan;
        setError(found);
        if (found) {
            event.currentTarget
                .querySelector<HTMLElement>('[role="radio"]')
                ?.focus();
            return;
        }
        setPending(true);
        await createWorkspace(setup);
        setPending(false);
        onDone();
    }

    return (
        <Form noValidate aria-labelledby={`${id}-title`} onSubmit={submit}>
            <StepHeading
                index={2}
                id={`${id}-title`}
                title="Choose a plan"
                description="Every plan starts with a 14-day trial of Pro."
            />
            <div className="flex flex-col gap-2">
                <RadioGroup
                    aria-labelledby={`${id}-title`}
                    aria-describedby={error ? `${id}-error` : undefined}
                    aria-invalid={error ? true : undefined}
                    value={setup.plan}
                    onValueChange={(plan) => {
                        onChange({ plan: String(plan) });
                        setError(undefined);
                    }}
                    className="grid gap-3 @xl:grid-cols-3"
                >
                    {PLANS.map((plan) => (
                        <label
                            key={plan.id}
                            htmlFor={`${id}-${plan.id}`}
                            className={card}
                        >
                            <Radio.Root
                                id={`${id}-${plan.id}`}
                                value={plan.id}
                                className="mt-0.5"
                            >
                                <Radio.Indicator />
                            </Radio.Root>
                            <span className="flex min-w-0 flex-col gap-1">
                                <span className="font-medium">{plan.name}</span>
                                <span className="text-sm">{plan.price}</span>
                                <span className="text-xs text-palette-accent/85">
                                    {plan.description}
                                </span>
                            </span>
                        </label>
                    ))}
                </RadioGroup>
                {error && <Text.Error id={`${id}-error`}>{error}</Text.Error>}
            </div>
            <Steps.Actions className="justify-between">
                <Steps.PrevTrigger disabled={pending}>Back</Steps.PrevTrigger>
                <Clickable.Button
                    type="submit"
                    className="palette-neutral"
                    disabled={pending}
                >
                    {pending && <Spinner aria-hidden />}
                    {pending ? "Creating…" : "Create workspace"}
                </Clickable.Button>
            </Steps.Actions>
        </Form>
    );
}
