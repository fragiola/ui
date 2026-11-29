"use client";

import { PartyPopperIcon } from "lucide-react";
import { Clickable } from "#/atoms/clickable";
import { Text } from "#/atoms/text";
import { DOMAIN, PLANS, type Setup } from "#/blocks/onboarding-01/data";
import { FeaturedIcon } from "#/ui/featured-icon";

// The done view: what was set up (the name, the URL, the team's size, who
// was invited and the plan), and a way to start over. The wizard moves the
// focus to its heading.
export function DoneView({
    setup,
    onRestart,
}: {
    setup: Setup;
    onRestart: () => void;
}) {
    const plan = PLANS.find((p) => p.id === setup.plan);
    const rows: [string, string][] = [
        ["Name", setup.name],
        ["URL", `${DOMAIN}${setup.slug}`],
        ["Team size", setup.size ?? ""],
        [
            "Invited",
            setup.invites.length === 0
                ? "No one yet"
                : `${setup.invites.length} as ${setup.role}`,
        ],
        ["Plan", plan ? `${plan.name}, ${plan.price}` : ""],
    ];
    return (
        <div className="flex flex-col items-center gap-4 text-center">
            <FeaturedIcon className="palette-green size-12">
                <PartyPopperIcon />
            </FeaturedIcon>
            <div className="flex flex-col gap-1">
                <Text.Heading
                    as="h2"
                    data-step-heading={3}
                    tabIndex={-1}
                    className="outline-none"
                >
                    {setup.name} is ready
                </Text.Heading>
                <p className="text-sm text-palette-accent/85">
                    {setup.invites.length === 0
                        ? "Invite your team from the workspace's settings."
                        : "Your invitations are on their way."}
                </p>
            </div>
            <dl className="grid w-full max-w-sm grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-start text-sm">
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
                Set up another workspace
            </Clickable.Button>
        </div>
    );
}
