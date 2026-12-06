"use client";

import { type FormEvent, useState } from "react";
import { Clickable } from "#/atoms/clickable";
import { Input, Textarea } from "#/atoms/fields";
import { Text } from "#/atoms/text";
import {
    bookMeeting,
    type Guest,
    guestErrors,
    type Slot,
} from "#/blocks/scheduling-01/data";
import { Field } from "#/ui/field";
import { Form } from "#/ui/form";
import { Spinner } from "#/ui/spinner";

const FIELDS = ["name", "email", "notes"] as const;

// The second stage: the guest's name, email and what they want to talk
// about. Confirm checks them, says what is wrong under each and moves the
// focus to the first; a valid booking waits on `bookMeeting` and calls
// `onBooked`. Back keeps what was typed and the slot.
export function DetailsForm({
    guest,
    slot,
    onChange,
    onBack,
    onBooked,
}: {
    guest: Guest;
    slot: Slot;
    onChange: (guest: Guest) => void;
    onBack: () => void;
    onBooked: () => void;
}) {
    const [errors, setErrors] = useState<ReturnType<typeof guestErrors>>({});
    const [pending, setPending] = useState(false);

    const change = (key: keyof Guest, value: string) => {
        onChange({ ...guest, [key]: value });
        setErrors(({ [key]: _cleared, ...rest }) => rest);
    };

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (pending) return;
        const form = event.currentTarget;
        const found = guestErrors(guest);
        setErrors(found);
        const first = FIELDS.find((key) => found[key]);
        if (first) {
            form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
            return;
        }
        setPending(true);
        await bookMeeting(slot, guest);
        setPending(false);
        onBooked();
    }

    return (
        <Form noValidate aria-label="Your details" onSubmit={submit}>
            <Text.Heading
                as="h2"
                data-stage-heading="details"
                tabIndex={-1}
                className="outline-none"
            >
                Your details
            </Text.Heading>
            <Field.Root invalid={Boolean(errors.name)}>
                <Field.Label>Name</Field.Label>
                <Field.Row>
                    <Field.Body>
                        <Input
                            name="name"
                            autoComplete="name"
                            value={guest.name}
                            onChange={(event) =>
                                change("name", event.target.value)
                            }
                        />
                    </Field.Body>
                </Field.Row>
                {errors.name && <Field.Error match>{errors.name}</Field.Error>}
            </Field.Root>
            <Field.Root invalid={Boolean(errors.email)}>
                <Field.Label>Email</Field.Label>
                <Field.Row>
                    <Field.Body>
                        <Input
                            name="email"
                            type="email"
                            autoComplete="email"
                            value={guest.email}
                            onChange={(event) =>
                                change("email", event.target.value)
                            }
                        />
                    </Field.Body>
                </Field.Row>
                {errors.email && (
                    <Field.Error match>{errors.email}</Field.Error>
                )}
            </Field.Root>
            <Field.Root invalid={Boolean(errors.notes)}>
                <Field.Label>What would you like to talk about?</Field.Label>
                <Field.Row>
                    <Field.Body>
                        <Textarea
                            name="notes"
                            rows={3}
                            value={guest.notes}
                            onChange={(event) =>
                                change("notes", event.target.value)
                            }
                        />
                    </Field.Body>
                </Field.Row>
                {errors.notes ? (
                    <Field.Error match>{errors.notes}</Field.Error>
                ) : (
                    <Field.Description>Optional.</Field.Description>
                )}
            </Field.Root>
            <div className="flex flex-wrap justify-between gap-2">
                <Clickable.Button
                    variant="outline"
                    disabled={pending}
                    onClick={onBack}
                >
                    Back
                </Clickable.Button>
                <Clickable.Button
                    type="submit"
                    className="palette-neutral"
                    disabled={pending}
                >
                    {pending && <Spinner aria-hidden />}
                    {pending ? "Booking…" : "Confirm booking"}
                </Clickable.Button>
            </div>
        </Form>
    );
}
