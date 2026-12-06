"use client";

import { CircleCheckIcon } from "lucide-react";
import { type FormEvent, useId, useRef, useState } from "react";
import { Clickable } from "#/atoms/clickable";
import {
    changePassword,
    PASSWORD_HINT,
    type PasswordDraft,
    passwordErrors,
} from "#/blocks/settings-01/data";
import { Card } from "#/ui/card";
import { Field } from "#/ui/field";
import { Form } from "#/ui/form";
import { PasswordInput } from "#/ui/password-input";
import { Spinner } from "#/ui/spinner";
import { Toast, type ToastData } from "#/ui/toast";

const EMPTY: PasswordDraft = { current: "", next: "", confirm: "" };

const FIELDS = [
    {
        key: "current",
        label: "Current password",
        autoComplete: "current-password",
    },
    { key: "next", label: "New password", autoComplete: "new-password" },
    {
        key: "confirm",
        label: "Confirm new password",
        autoComplete: "new-password",
    },
] as const;

// The password: the current one, a new one with its rules and its
// confirmation. Update checks them, says what is wrong under each field and
// moves the focus to the first; a valid change waits on `changePassword`,
// clears the fields and ends in a toast.
export function PasswordCard() {
    const toasts = Toast.useToastManager<ToastData>();
    const id = useId();
    const form = useRef<HTMLFormElement>(null);
    const [draft, setDraft] = useState(EMPTY);
    const [errors, setErrors] = useState<ReturnType<typeof passwordErrors>>({});
    const [pending, setPending] = useState(false);

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (pending) return;
        const found = passwordErrors(draft);
        setErrors(found);
        const first = FIELDS.find(({ key }) => found[key]);
        if (first) {
            document.getElementById(`${id}-${first.key}`)?.focus();
            return;
        }
        setPending(true);
        await changePassword(draft);
        setPending(false);
        setDraft(EMPTY);
        toasts.add({
            title: "Password changed",
            description: "Use the new one the next time you sign in.",
            data: { icon: <CircleCheckIcon />, palette: "palette-green" },
        });
    }

    return (
        <Card.Root>
            <Card.Header>
                <Card.Title id={`${id}-title`}>Password</Card.Title>
                <Card.Description>
                    Change it whenever you think someone else knows it.
                </Card.Description>
            </Card.Header>
            <Form
                ref={form}
                noValidate
                aria-labelledby={`${id}-title`}
                onSubmit={submit}
                className="contents"
            >
                <Card.Content className="flex flex-col gap-4">
                    {FIELDS.map(({ key, label, autoComplete }) => {
                        const error = errors[key];
                        const hint = key === "next" && !error;
                        return (
                            <Field.Root key={key} invalid={Boolean(error)}>
                                <Field.Label htmlFor={`${id}-${key}`}>
                                    {label}
                                </Field.Label>
                                <Field.Row>
                                    <PasswordInput.Root
                                        id={`${id}-${key}`}
                                        name={key}
                                        value={draft[key]}
                                        onValueChange={(value) => {
                                            setDraft((all) => ({
                                                ...all,
                                                [key]: value,
                                            }));
                                            setErrors(
                                                ({
                                                    [key]: _cleared,
                                                    ...rest
                                                }) => rest,
                                            );
                                        }}
                                    >
                                        <PasswordInput.Input
                                            autoComplete={autoComplete}
                                            aria-invalid={
                                                error ? true : undefined
                                            }
                                            aria-describedby={
                                                error || hint
                                                    ? `${id}-${key}-note`
                                                    : undefined
                                            }
                                        />
                                        <PasswordInput.VisibilityTrigger aria-label="Show password" />
                                    </PasswordInput.Root>
                                </Field.Row>
                                {error ? (
                                    <Field.Error id={`${id}-${key}-note`} match>
                                        {error}
                                    </Field.Error>
                                ) : (
                                    hint && (
                                        <Field.Description
                                            id={`${id}-${key}-note`}
                                        >
                                            {PASSWORD_HINT}
                                        </Field.Description>
                                    )
                                )}
                            </Field.Root>
                        );
                    })}
                </Card.Content>
                <Card.Footer className="justify-end">
                    <Clickable.Button
                        type="submit"
                        className="palette-neutral"
                        disabled={pending}
                    >
                        {pending && <Spinner aria-hidden />}
                        {pending ? "Updating…" : "Update password"}
                    </Clickable.Button>
                </Card.Footer>
            </Form>
        </Card.Root>
    );
}
