"use client";

import { type FormEvent, useState } from "react";
import { Clickable } from "#/atoms/clickable";
import { Input } from "#/atoms/fields";
import { validateEmail } from "#/blocks/authentication-04/data";
import { Dialog } from "#/ui/dialog";
import { Field } from "#/ui/field";
import { Form } from "#/ui/form";

// A wrong address is fixed where the code is asked for: a dialog with the
// email field, checked on save. Saving hands the new address to `onChange`
// and closes; the dialog gives the focus back to its trigger.
export function ChangeEmailDialog({
    email,
    onChange,
}: {
    email: string;
    onChange: (email: string) => void;
}) {
    const [open, setOpen] = useState(false);
    const [value, setValue] = useState(email);
    const [error, setError] = useState<string>();

    function save(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const next = value.trim();
        const found = validateEmail(next);
        setError(found);
        if (found) {
            event.currentTarget.querySelector("input")?.focus();
            return;
        }
        onChange(next);
        setOpen(false);
    }

    return (
        <Dialog.Root
            open={open}
            onOpenChange={(next) => {
                setOpen(next);
                if (next) {
                    setValue(email);
                    setError(undefined);
                }
            }}
        >
            <Dialog.Trigger
                render={<Clickable.Button variant="outline" size="sm" />}
            >
                Change email
            </Dialog.Trigger>
            <Dialog.Portal>
                <Dialog.Backdrop />
                <Dialog.Content>
                    <Form noValidate className="contents" onSubmit={save}>
                        <Dialog.Header>
                            <Dialog.Title>Change email</Dialog.Title>
                            <Dialog.Description>
                                We will send a new code to this address.
                            </Dialog.Description>
                        </Dialog.Header>
                        <Dialog.Body>
                            <Field.Root invalid={Boolean(error)}>
                                <Field.Label>Email</Field.Label>
                                <Field.Row>
                                    <Field.Body>
                                        <Input
                                            type="email"
                                            name="email"
                                            autoComplete="email"
                                            value={value}
                                            onChange={(event) => {
                                                setValue(event.target.value);
                                                setError(undefined);
                                            }}
                                        />
                                    </Field.Body>
                                </Field.Row>
                                {error && (
                                    <Field.Error match>{error}</Field.Error>
                                )}
                            </Field.Root>
                        </Dialog.Body>
                        <Dialog.Footer>
                            <Dialog.Close
                                render={<Clickable.Button variant="outline" />}
                            >
                                Cancel
                            </Dialog.Close>
                            <Clickable.Button
                                type="submit"
                                className="palette-neutral"
                            >
                                Send code
                            </Clickable.Button>
                        </Dialog.Footer>
                    </Form>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
}
