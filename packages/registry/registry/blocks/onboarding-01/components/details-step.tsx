"use client";

import { type FormEvent, useId, useState } from "react";
import { Clickable } from "#/atoms/clickable";
import { Input } from "#/atoms/fields";
import { StepHeading } from "#/blocks/onboarding-01/components/step-heading";
import {
    DOMAIN,
    detailsErrors,
    type Setup,
    slugOf,
    TEAM_SIZES,
} from "#/blocks/onboarding-01/data";
import { Field } from "#/ui/field";
import { Form } from "#/ui/form";
import { Select } from "#/ui/select";

const SIZE_ITEMS = Object.fromEntries(TEAM_SIZES.map((size) => [size, size]));

// The first step: the workspace's name, its URL (suggested from the name
// until it is edited) and the team's size. Continue checks the three, says
// what is wrong under each and moves the focus to the first; a valid step
// calls `onDone`.
export function DetailsStep({
    setup,
    onChange,
    onDone,
}: {
    setup: Setup;
    onChange: (patch: Partial<Setup>) => void;
    onDone: () => void;
}) {
    const id = useId();
    const [errors, setErrors] = useState<ReturnType<typeof detailsErrors>>({});
    // The URL follows the name until the user writes one of their own.
    const [slugEdited, setSlugEdited] = useState(false);
    const clear = (key: keyof typeof errors) =>
        setErrors(({ [key]: _cleared, ...rest }) => rest);

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const found = detailsErrors(setup);
        setErrors(found);
        const first = (["name", "slug", "size"] as const).find(
            (key) => found[key],
        );
        if (first) {
            event.currentTarget
                .querySelector<HTMLElement>(`[data-field="${first}"]`)
                ?.focus();
            return;
        }
        onDone();
    }

    return (
        <Form noValidate aria-labelledby={`${id}-title`} onSubmit={submit}>
            <StepHeading
                index={0}
                id={`${id}-title`}
                title="Workspace details"
                description="What your team will see when they sign in."
            />
            <Field.Root invalid={Boolean(errors.name)}>
                <Field.Label>Workspace name</Field.Label>
                <Field.Row>
                    <Field.Body>
                        <Input
                            data-field="name"
                            name="name"
                            autoComplete="organization"
                            placeholder="Acme"
                            value={setup.name}
                            onChange={(event) => {
                                const name = event.target.value;
                                onChange(
                                    slugEdited
                                        ? { name }
                                        : { name, slug: slugOf(name) },
                                );
                                clear("name");
                                if (!slugEdited) clear("slug");
                            }}
                        />
                    </Field.Body>
                </Field.Row>
                {errors.name && <Field.Error match>{errors.name}</Field.Error>}
            </Field.Root>
            <Field.Root invalid={Boolean(errors.slug)}>
                <Field.Label>Workspace URL</Field.Label>
                <Field.Row>
                    <Field.Addon side="inline-start">{DOMAIN}</Field.Addon>
                    <Field.Body>
                        <Input
                            data-field="slug"
                            name="slug"
                            autoCapitalize="none"
                            spellCheck={false}
                            value={setup.slug}
                            onChange={(event) => {
                                setSlugEdited(true);
                                onChange({ slug: event.target.value });
                                clear("slug");
                            }}
                        />
                    </Field.Body>
                </Field.Row>
                {errors.slug && <Field.Error match>{errors.slug}</Field.Error>}
            </Field.Root>
            <Field.Root invalid={Boolean(errors.size)}>
                <Field.Label id={`${id}-size`}>Team size</Field.Label>
                <Select.Root
                    items={SIZE_ITEMS}
                    value={setup.size}
                    onValueChange={(size) => {
                        onChange({ size: size === null ? null : String(size) });
                        clear("size");
                    }}
                >
                    <Select.Trigger
                        data-field="size"
                        aria-labelledby={`${id}-size`}
                        className="w-full @md:w-56"
                    >
                        <Select.Value placeholder="Choose a size" />
                    </Select.Trigger>
                    <Select.Content>
                        {TEAM_SIZES.map((size) => (
                            <Select.Item key={size} value={size}>
                                {size}
                            </Select.Item>
                        ))}
                    </Select.Content>
                </Select.Root>
                {errors.size && <Field.Error match>{errors.size}</Field.Error>}
            </Field.Root>
            <div className="flex justify-end">
                <Clickable.Button type="submit" className="palette-neutral">
                    Continue
                </Clickable.Button>
            </div>
        </Form>
    );
}
