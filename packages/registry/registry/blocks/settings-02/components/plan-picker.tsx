"use client";

import { CheckIcon, CircleCheckIcon } from "lucide-react";
import { useId, useRef, useState } from "react";
import { Badge } from "#/atoms/badge";
import { Clickable } from "#/atoms/clickable";
import { changePlan, money, PLANS } from "#/blocks/settings-02/data";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";
import { Card } from "#/ui/card";
import { Radio, RadioGroup } from "#/ui/radio";
import { Spinner } from "#/ui/spinner";
import { Toast, type ToastData } from "#/ui/toast";

// A plan card is a label around its radio: a press anywhere on it chooses
// the plan, the arrows move between them, and the chosen one takes the
// `ring` border.
const card = cn(
    foundation.panel(),
    "flex cursor-pointer flex-col gap-3 p-4 transition-colors duration-150 has-data-checked:border-palette-ring",
);

// The plans, one radio card each with its price and what it includes, the
// current one badged. Choosing another brings up the switch, which waits on
// `changePlan`, makes it the current plan (`onChange`) and ends in a toast.
export function PlanPicker({
    current,
    onChange,
}: {
    current: string;
    onChange: (plan: string) => void;
}) {
    const toasts = Toast.useToastManager<ToastData>();
    const id = useId();
    const [chosen, setChosen] = useState(current);
    const [pending, setPending] = useState(false);
    // The switch's buttons leave with the decision: the focus goes back to
    // the plan that is now chosen.
    const plans = useRef<HTMLDivElement>(null);
    const focusChosen = () =>
        requestAnimationFrame(() =>
            plans.current
                ?.querySelector<HTMLElement>(
                    '[role="radio"][aria-checked="true"]',
                )
                ?.focus(),
        );
    const next = PLANS.find((plan) => plan.id === chosen);

    async function confirm() {
        if (!next) return;
        setPending(true);
        await changePlan(next.id);
        setPending(false);
        onChange(next.id);
        focusChosen();
        toasts.add({
            title: "Plan changed",
            description: `You are now on ${next.name}, ${money(next.price)} a month.`,
            data: { icon: <CircleCheckIcon />, palette: "palette-green" },
        });
    }

    return (
        <Card.Root>
            <Card.Header>
                <Card.Title as="h2" id={`${id}-title`}>
                    Plan
                </Card.Title>
                <Card.Description>
                    Change it at any time; the difference is prorated.
                </Card.Description>
            </Card.Header>
            <Card.Content ref={plans}>
                <RadioGroup
                    aria-labelledby={`${id}-title`}
                    value={chosen}
                    onValueChange={(value) => setChosen(String(value))}
                    className="grid gap-4 @2xl:grid-cols-3"
                >
                    {PLANS.map((plan) => (
                        <label
                            key={plan.id}
                            htmlFor={`${id}-${plan.id}`}
                            className={card}
                        >
                            <span className="flex items-center justify-between gap-2">
                                <span className="flex items-center gap-2 font-medium">
                                    <Radio.Root
                                        id={`${id}-${plan.id}`}
                                        value={plan.id}
                                    >
                                        <Radio.Indicator />
                                    </Radio.Root>
                                    {plan.name}
                                </span>
                                {plan.id === current && (
                                    <Badge variant="soft">Current</Badge>
                                )}
                            </span>
                            <span className="text-2xl font-semibold">
                                {money(plan.price)}
                                <span className="text-sm font-normal text-palette-accent/85">
                                    {" "}
                                    a month
                                </span>
                            </span>
                            <span className="text-sm text-palette-accent/85">
                                {plan.description}
                            </span>
                            <ul className="flex flex-col gap-1.5 text-sm">
                                {plan.features.map((feature) => (
                                    <li
                                        key={feature}
                                        className="flex items-center gap-2"
                                    >
                                        <CheckIcon
                                            aria-hidden="true"
                                            className="size-icon-sm shrink-0"
                                        />
                                        {feature}
                                    </li>
                                ))}
                            </ul>
                        </label>
                    ))}
                </RadioGroup>
            </Card.Content>
            {chosen !== current && next && (
                <Card.Footer className="flex-wrap justify-end">
                    <Clickable.Button
                        variant="outline"
                        disabled={pending}
                        onClick={() => {
                            setChosen(current);
                            focusChosen();
                        }}
                    >
                        Keep current plan
                    </Clickable.Button>
                    <Clickable.Button
                        className="palette-neutral"
                        disabled={pending}
                        onClick={confirm}
                    >
                        {pending && <Spinner aria-hidden />}
                        {pending ? "Switching…" : `Switch to ${next.name}`}
                    </Clickable.Button>
                </Card.Footer>
            )}
        </Card.Root>
    );
}
