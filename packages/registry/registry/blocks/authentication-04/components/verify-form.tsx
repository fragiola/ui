"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import { Clickable } from "#/atoms/clickable";
import { CODE_LENGTH, verifyCode } from "#/blocks/authentication-04/data";
import { Field } from "#/ui/field";
import { Form } from "#/ui/form";
import { OTPField } from "#/ui/otp-field";
import { Spinner } from "#/ui/spinner";

const SLOTS = Array.from({ length: CODE_LENGTH }, (_, index) => index);
const HALF = Math.ceil(CODE_LENGTH / 2);

// The code: six digit slots in two groups. Typing moves to the next slot
// and a pasted code fills them all; the form submits itself when the code
// is whole, and the button submits it too (with a message when a digit is
// missing). A valid code waits on `verifyCode` and calls `onVerified`.
// Remount it (a new `key`) to clear the code.
export function VerifyForm({
    labelledBy,
    onVerified,
}: {
    labelledBy: string;
    onVerified: () => void;
}) {
    const slots = useRef<HTMLDivElement>(null);
    // A request that answers after the form is gone (the address changed
    // meanwhile) is ignored: that code was for the old address.
    const mounted = useRef(false);
    useEffect(() => {
        mounted.current = true;
        return () => {
            mounted.current = false;
        };
    }, []);
    const [code, setCode] = useState("");
    const [error, setError] = useState<string>();
    const [pending, setPending] = useState(false);

    async function verify(value: string) {
        if (pending) return;
        if (value.length < CODE_LENGTH) {
            setError(`Enter all ${CODE_LENGTH} digits of the code.`);
            slots.current?.querySelectorAll("input")[value.length]?.focus();
            return;
        }
        setPending(true);
        await verifyCode(value);
        if (!mounted.current) return;
        setPending(false);
        onVerified();
    }

    return (
        <Form
            noValidate
            aria-labelledby={labelledBy}
            onSubmit={(event: FormEvent<HTMLFormElement>) => {
                event.preventDefault();
                verify(code);
            }}
        >
            <Field.Root invalid={Boolean(error)} className="items-center">
                <Field.Label>Verification code</Field.Label>
                <OTPField.Root
                    ref={slots}
                    length={CODE_LENGTH}
                    name="code"
                    value={code}
                    disabled={pending}
                    onValueChange={(value) => {
                        setCode(value);
                        setError(undefined);
                    }}
                    onValueComplete={verify}
                >
                    {SLOTS.map((slot) => [
                        slot === HALF && <OTPField.Separator key="separator" />,
                        <OTPField.Input
                            key={slot}
                            aria-label={`Digit ${slot + 1} of ${CODE_LENGTH}`}
                        />,
                    ])}
                </OTPField.Root>
                {error && (
                    <Field.Error match className="text-center">
                        {error}
                    </Field.Error>
                )}
            </Field.Root>
            <Clickable.Button
                type="submit"
                className="palette-neutral w-full"
                disabled={pending}
            >
                {pending && <Spinner aria-hidden />}
                {pending ? "Verifying…" : "Verify email"}
            </Clickable.Button>
        </Form>
    );
}
