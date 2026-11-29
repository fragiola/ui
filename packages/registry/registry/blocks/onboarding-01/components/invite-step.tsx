"use client";

import { type FormEvent, useId, useState } from "react";
import { Clickable } from "#/atoms/clickable";
import { Text } from "#/atoms/text";
import { StepHeading } from "#/blocks/onboarding-01/components/step-heading";
import {
    INVITE_ROLES,
    isEmail,
    MAX_INVITES,
    type Setup,
} from "#/blocks/onboarding-01/data";
import { Field } from "#/ui/field";
import { Form } from "#/ui/form";
import { Select } from "#/ui/select";
import { Steps } from "#/ui/steps";
import { TagsInput } from "#/ui/tags-input";

const ROLE_ITEMS = Object.fromEntries(INVITE_ROLES.map((role) => [role, role]));

// The second step: the people to invite, as tags (Enter, a comma or a
// paste adds addresses; a wrong one stays in the field with the reason
// below), and the role they join with. It is optional: Continue with no one
// skips it. Back keeps what was typed.
export function InviteStep({
    setup,
    onChange,
    onDone,
}: {
    setup: Setup;
    onChange: (patch: Partial<Setup>) => void;
    onDone: () => void;
}) {
    const id = useId();
    const [refused, setRefused] = useState<string | null>(null);

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        onDone();
    }

    return (
        <Form noValidate aria-labelledby={`${id}-title`} onSubmit={submit}>
            <StepHeading
                index={1}
                id={`${id}-title`}
                title="Invite your team"
                description="They get an email to join; you can do it later too."
            />
            <div className="flex flex-col gap-2">
                <Text.Label id={`${id}-people`}>Email addresses</Text.Label>
                <TagsInput.Root
                    name="invites"
                    value={setup.invites}
                    max={MAX_INVITES}
                    validate={isEmail}
                    onValueChange={(invites: string[]) => {
                        onChange({ invites });
                        setRefused(null);
                    }}
                    onValueInvalid={(text, { cause }) =>
                        setRefused(
                            cause === "duplicate"
                                ? `${text} is already on the list.`
                                : cause === "max"
                                  ? `Up to ${MAX_INVITES} people at a time.`
                                  : `${text} is not an email address.`,
                        )
                    }
                >
                    {({ value }) => (
                        <>
                            <TagsInput.Control>
                                {value.map((email, index) => (
                                    <TagsInput.Tag key={email} index={index}>
                                        <TagsInput.TagText>
                                            {email}
                                        </TagsInput.TagText>
                                        <TagsInput.TagRemove
                                            aria-label={`Remove ${email}`}
                                        />
                                    </TagsInput.Tag>
                                ))}
                                <TagsInput.Input
                                    aria-labelledby={`${id}-people`}
                                    aria-describedby={`${id}-people-note`}
                                    placeholder="name@example.com"
                                />
                            </TagsInput.Control>
                            <TagsInput.ClearTrigger aria-label="Clear the addresses" />
                        </>
                    )}
                </TagsInput.Root>
                <div id={`${id}-people-note`} role="status" className="text-xs">
                    {refused ? (
                        <Text.Error>{refused}</Text.Error>
                    ) : (
                        <span className="text-palette-accent/85">
                            {setup.invites.length === 0
                                ? "Press Enter or type a comma after each address."
                                : `${setup.invites.length} of ${MAX_INVITES} people invited.`}
                        </span>
                    )}
                </div>
            </div>
            <Field.Root>
                <Field.Label id={`${id}-role`}>They join as</Field.Label>
                <Select.Root
                    items={ROLE_ITEMS}
                    value={setup.role}
                    onValueChange={(role) => onChange({ role: String(role) })}
                >
                    <Select.Trigger
                        aria-labelledby={`${id}-role`}
                        className="w-full @md:w-56"
                    >
                        <Select.Value />
                    </Select.Trigger>
                    <Select.Content>
                        {INVITE_ROLES.map((role) => (
                            <Select.Item key={role} value={role}>
                                {role}
                            </Select.Item>
                        ))}
                    </Select.Content>
                </Select.Root>
            </Field.Root>
            <Steps.Actions className="justify-between">
                <Steps.PrevTrigger>Back</Steps.PrevTrigger>
                <Clickable.Button type="submit" className="palette-neutral">
                    {setup.invites.length === 0 ? "Skip for now" : "Continue"}
                </Clickable.Button>
            </Steps.Actions>
        </Form>
    );
}
