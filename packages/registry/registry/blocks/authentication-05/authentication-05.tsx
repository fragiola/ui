"use client";

import { useState } from "react";
import { DoneStep } from "#/blocks/authentication-05/components/done-step";
import { NewPasswordStep } from "#/blocks/authentication-05/components/new-password-step";
import { RequestStep } from "#/blocks/authentication-05/components/request-step";
import { cn } from "#/lib/cn";
import { Card } from "#/ui/card";

type Step =
    | { name: "request"; moved: boolean }
    | { name: "set"; email: string }
    | { name: "done" };

// Authentication 05 — reset a password, one block with three states:
// request a link by email, set the new password (what the link opens), and
// the success view back to sign in. Each move gives the focus to the new
// step's heading. Mount it in the app's reset route; the app splits the
// steps across the email round trip with its own state.
//
// The one prop is `className`, the palette channel (`palette-surface-blue`).
export function Authentication05({ className }: { className?: string }) {
    const [step, setStep] = useState<Step>({ name: "request", moved: false });
    return (
        <div
            className={cn(
                "palette-surface flex min-h-full w-full flex-col items-center justify-center bg-palette-base p-4 text-palette-contrast sm:p-10",
                className,
            )}
        >
            <Card.Root className="w-full max-w-sm">
                {step.name === "request" && (
                    <RequestStep
                        focus={step.moved}
                        onSent={(email) => setStep({ name: "set", email })}
                    />
                )}
                {step.name === "set" && (
                    <NewPasswordStep
                        email={step.email}
                        onBack={() => setStep({ name: "request", moved: true })}
                        onDone={() => setStep({ name: "done" })}
                    />
                )}
                {step.name === "done" && (
                    <DoneStep
                        onSignIn={() =>
                            setStep({ name: "request", moved: true })
                        }
                    />
                )}
            </Card.Root>
        </div>
    );
}
