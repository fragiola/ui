"use client";

import { useId, useState } from "react";
import { CheckInbox } from "#/blocks/authentication-03/components/check-inbox";
import { SignUpForm } from "#/blocks/authentication-03/components/sign-up-form";
import { cn } from "#/lib/cn";
import { Card } from "#/ui/card";
import { Link } from "#/ui/link";
import { Toast } from "#/ui/toast";

// Authentication 03 — a sign-up card: name, email, a password with a live
// checklist of its rules, the terms and the other ways in. A valid submit
// turns the card into a check-your-inbox view, with a way back. Mount it in
// the app's sign-up route; it fills the height it is given and scrolls with
// the page when that is less than the card.
//
// The one prop is `className`, the palette channel (`palette-surface-blue`).
export function Authentication03({ className }: { className?: string }) {
    const titleId = useId();
    const [created, setCreated] = useState<string | null>(null);
    return (
        <Toast.Provider>
            <div
                className={cn(
                    "palette-surface flex min-h-full w-full flex-col items-center justify-center bg-palette-base p-4 text-palette-contrast sm:p-10",
                    className,
                )}
            >
                <Card.Root className="w-full max-w-sm">
                    {created ? (
                        <CheckInbox
                            email={created}
                            onBack={() => setCreated(null)}
                        />
                    ) : (
                        <>
                            <Card.Header>
                                <Card.Title as="h1" id={titleId}>
                                    Create your account
                                </Card.Title>
                                <Card.Description>
                                    Start with your name and work email.
                                </Card.Description>
                            </Card.Header>
                            <Card.Content>
                                <SignUpForm
                                    labelledBy={titleId}
                                    onCreated={setCreated}
                                />
                            </Card.Content>
                            <Card.Footer className="justify-center text-sm">
                                <p className="text-palette-accent/85">
                                    Already have an account?{" "}
                                    <Link href="#sign-in">Sign in</Link>
                                </p>
                            </Card.Footer>
                        </>
                    )}
                </Card.Root>
            </div>
            <Toast.Template.Simple />
        </Toast.Provider>
    );
}
