"use client";

import { CircleCheckIcon, MailIcon } from "lucide-react";
import { useId, useState } from "react";
import { ChangeEmailDialog } from "#/blocks/authentication-04/components/change-email-dialog";
import { ResendButton } from "#/blocks/authentication-04/components/resend-button";
import { Verified } from "#/blocks/authentication-04/components/verified";
import { VerifyForm } from "#/blocks/authentication-04/components/verify-form";
import { DEFAULT_EMAIL, sendCode } from "#/blocks/authentication-04/data";
import { cn } from "#/lib/cn";
import { Card } from "#/ui/card";
import { FeaturedIcon } from "#/ui/featured-icon";
import { Toast, type ToastData } from "#/ui/toast";

// Authentication 04 — verify an email: the six-digit code that was sent,
// a resend button behind its countdown, and a dialog to change the address
// (a new address sends a new code, clears the slots and restarts the
// countdown). A whole code ends in a verified view. Mount it after sign-up.
//
// The one prop is `className`, the palette channel (`palette-surface-blue`).
export function Authentication04({ className }: { className?: string }) {
    return (
        <Toast.Provider>
            <div
                className={cn(
                    "palette-surface flex min-h-full w-full flex-col items-center justify-center bg-palette-base p-4 text-palette-contrast sm:p-10",
                    className,
                )}
            >
                <Verify />
            </div>
            <Toast.Template.Simple />
        </Toast.Provider>
    );
}

function Verify() {
    const toasts = Toast.useToastManager<ToastData>();
    const titleId = useId();
    const [email, setEmail] = useState(DEFAULT_EMAIL);
    const [verified, setVerified] = useState(false);
    // A new round (another address, or another code): the slots clear and
    // the countdown starts over.
    const [round, setRound] = useState(0);

    const send = async (to: string, title: string) => {
        await sendCode(to);
        toasts.add({
            title,
            description: `Check ${to} for a new code.`,
            data: { icon: <CircleCheckIcon />, palette: "palette-green" },
        });
    };

    return (
        <Card.Root className="w-full max-w-sm">
            {verified ? (
                <Verified
                    email={email}
                    onContinue={() => {
                        setVerified(false);
                        setRound((n) => n + 1);
                    }}
                />
            ) : (
                <>
                    <Card.Header className="justify-items-center text-center">
                        <FeaturedIcon className="mb-2 size-12">
                            <MailIcon />
                        </FeaturedIcon>
                        <Card.Title as="h1" id={titleId}>
                            Check your email
                        </Card.Title>
                        <Card.Description>
                            Enter the code we sent to{" "}
                            <span className="font-medium text-palette-contrast">
                                {email}
                            </span>
                            .
                        </Card.Description>
                    </Card.Header>
                    <Card.Content>
                        <VerifyForm
                            key={round}
                            labelledBy={titleId}
                            onVerified={() => setVerified(true)}
                        />
                    </Card.Content>
                    <Card.Footer className="flex-wrap justify-center">
                        <ResendButton
                            key={round}
                            onResend={() => send(email, "Code sent")}
                        />
                        <ChangeEmailDialog
                            email={email}
                            onChange={(next) => {
                                setEmail(next);
                                setRound((n) => n + 1);
                                send(next, "Email changed");
                            }}
                        />
                    </Card.Footer>
                </>
            )}
        </Card.Root>
    );
}
