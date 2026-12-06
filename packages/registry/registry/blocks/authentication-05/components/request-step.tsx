"use client";

import { type FormEvent, useId, useState } from "react";
import { Clickable } from "#/atoms/clickable";
import { Input } from "#/atoms/fields";
import { StepTitle } from "#/blocks/authentication-05/components/step-title";
import { requestReset, validateEmail } from "#/blocks/authentication-05/data";
import { Card } from "#/ui/card";
import { Field } from "#/ui/field";
import { Form } from "#/ui/form";
import { Link } from "#/ui/link";
import { Spinner } from "#/ui/spinner";

// Step one: the email to send the reset link to. Checked on submit; a valid
// one waits on `requestReset` and hands the address to `onSent`.
export function RequestStep({
    focus,
    onSent,
}: {
    focus: boolean;
    onSent: (email: string) => void;
}) {
    const titleId = useId();
    const emailId = useId();
    const [email, setEmail] = useState("");
    const [error, setError] = useState<string>();
    const [pending, setPending] = useState(false);

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const value = email.trim();
        const found = validateEmail(value);
        setError(found);
        if (found) {
            document.getElementById(emailId)?.focus();
            return;
        }
        setPending(true);
        await requestReset(value);
        setPending(false);
        onSent(value);
    }

    return (
        <>
            <Card.Header>
                <StepTitle id={titleId} focus={focus}>
                    Forgot your password?
                </StepTitle>
                <Card.Description>
                    Enter your email and we will send you a link to reset it.
                </Card.Description>
            </Card.Header>
            <Card.Content>
                <Form noValidate aria-labelledby={titleId} onSubmit={submit}>
                    <Field.Root invalid={Boolean(error)}>
                        <Field.Label>Email</Field.Label>
                        <Field.Row>
                            <Field.Body>
                                <Input
                                    id={emailId}
                                    type="email"
                                    name="email"
                                    autoComplete="email"
                                    placeholder="you@example.com"
                                    value={email}
                                    onChange={(event) => {
                                        setEmail(event.target.value);
                                        setError(undefined);
                                    }}
                                />
                            </Field.Body>
                        </Field.Row>
                        {error && <Field.Error match>{error}</Field.Error>}
                    </Field.Root>
                    <Clickable.Button
                        type="submit"
                        className="palette-neutral w-full"
                        disabled={pending}
                    >
                        {pending && <Spinner aria-hidden />}
                        {pending ? "Sending…" : "Send reset link"}
                    </Clickable.Button>
                </Form>
            </Card.Content>
            <Card.Footer className="justify-center text-sm">
                <Link href="#sign-in">Back to sign in</Link>
            </Card.Footer>
        </>
    );
}
