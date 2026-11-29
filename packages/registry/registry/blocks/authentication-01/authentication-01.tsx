"use client";

import { useId } from "react";
import { SignInForm } from "#/blocks/authentication-01/components/sign-in-form";
import { cn } from "#/lib/cn";
import { Card } from "#/ui/card";
import { Link } from "#/ui/link";
import { Toast } from "#/ui/toast";

// Authentication 01 — a sign-in card: email, password, remember me, the
// forgot link and the other ways in, centred on the floor. Mount it in the
// app's sign-in route; it fills the height it is given and scrolls with
// the page when that is less than the card.
//
// The one prop is `className`, the palette channel: a surface-tier palette
// (`palette-surface-blue`) replaces the floor and everything follows.
export function Authentication01({ className }: { className?: string }) {
    const titleId = useId();
    return (
        <Toast.Provider>
            <div
                className={cn(
                    "palette-surface flex min-h-full w-full flex-col items-center justify-center bg-palette-base p-4 text-palette-contrast sm:p-10",
                    className,
                )}
            >
                <Card.Root className="w-full max-w-sm">
                    <Card.Header>
                        <Card.Title as="h1" id={titleId}>
                            Sign in to your account
                        </Card.Title>
                        <Card.Description>
                            Enter your email and password to continue.
                        </Card.Description>
                    </Card.Header>
                    <Card.Content>
                        <SignInForm labelledBy={titleId} />
                    </Card.Content>
                    <Card.Footer className="justify-center text-sm">
                        <p className="text-palette-accent/85">
                            No account yet?{" "}
                            <Link href="#sign-up">Create one</Link>
                        </p>
                    </Card.Footer>
                </Card.Root>
            </div>
            <Toast.Template.Simple />
        </Toast.Provider>
    );
}
