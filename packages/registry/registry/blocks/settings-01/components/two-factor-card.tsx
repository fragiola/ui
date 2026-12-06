"use client";

import { CircleCheckIcon } from "lucide-react";
import { type FormEvent, useId, useRef, useState } from "react";
import { Badge } from "#/atoms/badge";
import { Clickable } from "#/atoms/clickable";
import { Text } from "#/atoms/text";
import {
    CODE_LENGTH,
    enableTwoFactor,
    SETUP_KEY,
} from "#/blocks/settings-01/data";
import { Card } from "#/ui/card";
import { Clipboard } from "#/ui/clipboard";
import { Field } from "#/ui/field";
import { Form } from "#/ui/form";
import { OTPField } from "#/ui/otp-field";
import { Spinner } from "#/ui/spinner";
import { Toast, type ToastData } from "#/ui/toast";

const SLOTS = Array.from({ length: CODE_LENGTH }, (_, index) => index);

type Stage = "off" | "setup" | "on";

// Two-factor authentication in three states: off with Enable; the setup
// step, the key for an authenticator app (a Clipboard: read-only, with a
// copy button) and the six-digit code it shows
// (an OTP field, checked on Verify or once whole), with Cancel; and on,
// with Disable. Each move puts the focus on what replaced the button.
export function TwoFactorCard() {
    const toasts = Toast.useToastManager<ToastData>();
    const id = useId();
    const slots = useRef<HTMLDivElement>(null);
    const toggle = useRef<HTMLButtonElement>(null);
    const [stage, setStage] = useState<Stage>("off");
    const [code, setCode] = useState("");
    const [error, setError] = useState<string>();
    const [pending, setPending] = useState(false);

    const focusToggle = () =>
        requestAnimationFrame(() => toggle.current?.focus());

    const start = () => {
        setCode("");
        setError(undefined);
        setStage("setup");
        requestAnimationFrame(() =>
            slots.current?.querySelector("input")?.focus(),
        );
    };

    async function verify(value: string) {
        if (pending) return;
        if (value.length < CODE_LENGTH) {
            setError(`Enter all ${CODE_LENGTH} digits of the code.`);
            slots.current?.querySelectorAll("input")[value.length]?.focus();
            return;
        }
        setPending(true);
        await enableTwoFactor(value);
        setPending(false);
        setStage("on");
        focusToggle();
        toasts.add({
            title: "Two-factor authentication on",
            description: "Sign-ins now ask for a code from your app.",
            data: { icon: <CircleCheckIcon />, palette: "palette-green" },
        });
    }

    return (
        <Card.Root>
            <Card.Header>
                <Card.Title id={`${id}-title`}>
                    Two-factor authentication
                </Card.Title>
                <Card.Description>
                    A code from an authenticator app at every sign-in.
                </Card.Description>
                <Card.Action>
                    <Badge
                        variant="soft"
                        className={stage === "on" ? "palette-green" : undefined}
                    >
                        {stage === "on" ? "On" : "Off"}
                    </Badge>
                </Card.Action>
            </Card.Header>
            {stage === "setup" ? (
                <Form
                    noValidate
                    aria-labelledby={`${id}-title`}
                    className="contents"
                    onSubmit={(event: FormEvent<HTMLFormElement>) => {
                        event.preventDefault();
                        verify(code);
                    }}
                >
                    <Card.Content className="flex flex-col gap-4">
                        <div className="flex flex-col gap-2">
                            <Text.Label htmlFor={`${id}-key`}>
                                Add this key to your authenticator app
                            </Text.Label>
                            <Clipboard.Template.Simple
                                id={`${id}-key`}
                                value={SETUP_KEY}
                                announcement="Key copied"
                            />
                        </div>
                        <Field.Root invalid={Boolean(error)}>
                            <Field.Label>Code from the app</Field.Label>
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
                                {SLOTS.map((slot) => (
                                    <OTPField.Input
                                        key={slot}
                                        aria-label={`Digit ${slot + 1} of ${CODE_LENGTH}`}
                                    />
                                ))}
                            </OTPField.Root>
                            {error && <Field.Error match>{error}</Field.Error>}
                        </Field.Root>
                    </Card.Content>
                    <Card.Footer className="flex-wrap justify-end">
                        <Clickable.Button
                            variant="outline"
                            disabled={pending}
                            onClick={() => {
                                setStage("off");
                                focusToggle();
                            }}
                        >
                            Cancel
                        </Clickable.Button>
                        <Clickable.Button
                            type="submit"
                            className="palette-neutral"
                            disabled={pending}
                        >
                            {pending && <Spinner aria-hidden />}
                            {pending ? "Verifying…" : "Verify and enable"}
                        </Clickable.Button>
                    </Card.Footer>
                </Form>
            ) : (
                <Card.Footer className="justify-end">
                    <Clickable.Button
                        ref={toggle}
                        variant={stage === "on" ? "outline" : undefined}
                        className={
                            stage === "on" ? undefined : "palette-neutral"
                        }
                        onClick={() => {
                            if (stage === "off") return start();
                            setStage("off");
                            toasts.add({
                                title: "Two-factor authentication off",
                                description:
                                    "Sign-ins ask for your password only.",
                                data: { icon: <CircleCheckIcon /> },
                            });
                        }}
                    >
                        {stage === "on" ? "Disable" : "Enable"}
                    </Clickable.Button>
                </Card.Footer>
            )}
        </Card.Root>
    );
}
