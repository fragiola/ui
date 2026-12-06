"use client";

import { MailCheckIcon } from "lucide-react";
import { type FormEvent, useId, useState } from "react";
import { Clickable } from "#/atoms/clickable";
import { StepTitle } from "#/blocks/authentication-05/components/step-title";
import {
    type NewPasswordErrors,
    PASSWORD_HINT,
    resetPassword,
    validateNewPassword,
} from "#/blocks/authentication-05/data";
import { Alert } from "#/ui/alert";
import { Card } from "#/ui/card";
import { Field } from "#/ui/field";
import { Form } from "#/ui/form";
import { PasswordInput } from "#/ui/password-input";
import { Spinner } from "#/ui/spinner";

// Step two, what the emailed link opens: the new password and the same
// again. Checked on submit (the rule, then the match); a valid pair waits
// on `resetPassword` and calls `onDone`. `onBack` sends another link.
export function NewPasswordStep({
    email,
    onBack,
    onDone,
}: {
    email: string;
    onBack: () => void;
    onDone: () => void;
}) {
    const titleId = useId();
    const ids = { password: useId(), confirm: useId() };
    const hintId = useId();
    const errorIds = { password: useId(), confirm: useId() };
    const [values, setValues] = useState({ password: "", confirm: "" });
    const [errors, setErrors] = useState<NewPasswordErrors>({});
    const [pending, setPending] = useState(false);

    const change = (key: keyof NewPasswordErrors, value: string) => {
        setValues((current) => ({ ...current, [key]: value }));
        setErrors((current) => ({ ...current, [key]: undefined }));
    };

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const found = validateNewPassword(values.password, values.confirm);
        setErrors(found);
        if (found.password || found.confirm) {
            document
                .getElementById(found.password ? ids.password : ids.confirm)
                ?.focus();
            return;
        }
        setPending(true);
        await resetPassword(values.password);
        setPending(false);
        onDone();
    }

    const described = (key: keyof NewPasswordErrors, extra?: string) =>
        [extra, errors[key] ? errorIds[key] : undefined]
            .filter(Boolean)
            .join(" ") || undefined;

    return (
        <>
            <Card.Header>
                <StepTitle id={titleId} focus>
                    Set a new password
                </StepTitle>
                <Card.Description>
                    Choose a password you have not used here before.
                </Card.Description>
            </Card.Header>
            <Card.Content className="flex flex-col gap-6">
                <Alert.Root>
                    <Alert.Icon className="palette-green">
                        <MailCheckIcon />
                    </Alert.Icon>
                    <Alert.Title>Reset link sent</Alert.Title>
                    <Alert.Description>
                        We sent it to {email}. In your app, this step opens from
                        that link.
                    </Alert.Description>
                </Alert.Root>
                <Form noValidate aria-labelledby={titleId} onSubmit={submit}>
                    <Field.Root invalid={Boolean(errors.password)}>
                        <Field.Label htmlFor={ids.password}>
                            New password
                        </Field.Label>
                        <Field.Row>
                            <PasswordInput.Root
                                id={ids.password}
                                name="password"
                                value={values.password}
                                onValueChange={(value) =>
                                    change("password", value)
                                }
                            >
                                <PasswordInput.Input
                                    autoComplete="new-password"
                                    aria-invalid={
                                        errors.password ? true : undefined
                                    }
                                    aria-describedby={described(
                                        "password",
                                        errors.password ? undefined : hintId,
                                    )}
                                />
                                <PasswordInput.VisibilityTrigger aria-label="Show password" />
                            </PasswordInput.Root>
                        </Field.Row>
                        {errors.password ? (
                            <Field.Error id={errorIds.password} match>
                                {errors.password}
                            </Field.Error>
                        ) : (
                            <Field.Description id={hintId}>
                                {PASSWORD_HINT}
                            </Field.Description>
                        )}
                    </Field.Root>
                    <Field.Root invalid={Boolean(errors.confirm)}>
                        <Field.Label htmlFor={ids.confirm}>
                            Confirm password
                        </Field.Label>
                        <Field.Row>
                            <PasswordInput.Root
                                id={ids.confirm}
                                name="confirm"
                                value={values.confirm}
                                onValueChange={(value) =>
                                    change("confirm", value)
                                }
                            >
                                <PasswordInput.Input
                                    autoComplete="new-password"
                                    aria-invalid={
                                        errors.confirm ? true : undefined
                                    }
                                    aria-describedby={described("confirm")}
                                />
                                <PasswordInput.VisibilityTrigger aria-label="Show password" />
                            </PasswordInput.Root>
                        </Field.Row>
                        {errors.confirm && (
                            <Field.Error id={errorIds.confirm} match>
                                {errors.confirm}
                            </Field.Error>
                        )}
                    </Field.Root>
                    <Clickable.Button
                        type="submit"
                        className="palette-neutral w-full"
                        disabled={pending}
                    >
                        {pending && <Spinner aria-hidden />}
                        {pending ? "Saving…" : "Reset password"}
                    </Clickable.Button>
                </Form>
            </Card.Content>
            <Card.Footer className="justify-center">
                <Clickable.Button
                    variant="ghost"
                    size="sm"
                    disabled={pending}
                    onClick={onBack}
                >
                    Use another email
                </Clickable.Button>
            </Card.Footer>
        </>
    );
}
