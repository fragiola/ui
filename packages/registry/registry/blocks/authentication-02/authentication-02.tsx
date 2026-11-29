"use client";

import { CommandIcon } from "lucide-react";
import { useId } from "react";
import { Text } from "#/atoms/text";
import { CoverPanel } from "#/blocks/authentication-02/components/cover-panel";
import { SignInForm } from "#/blocks/authentication-02/components/sign-in-form";
import { cn } from "#/lib/cn";
import { FeaturedIcon } from "#/ui/featured-icon";
import { Link } from "#/ui/link";
import { Toast } from "#/ui/toast";

// Authentication 02 — a split sign-in: the form on the floor beside a
// cover panel tinted with palette-blue. From `md` the two share the width;
// below it the cover is hidden and the form takes the one column. Mount it
// in the app's sign-in route; it fills the height it is given.
//
// The one prop is `className`, the palette channel of the floor
// (`palette-surface-blue`); the cover's palette is its own class.
export function Authentication02({ className }: { className?: string }) {
    const titleId = useId();
    return (
        <Toast.Provider>
            <div
                className={cn(
                    "palette-surface grid min-h-full w-full bg-palette-base text-palette-contrast md:grid-cols-2",
                    className,
                )}
            >
                <div className="flex flex-col gap-10 p-6 md:p-10">
                    <p className="flex items-center gap-2 font-semibold">
                        <FeaturedIcon className="size-8">
                            <CommandIcon className="size-icon" />
                        </FeaturedIcon>
                        Acme
                    </p>
                    <div className="flex flex-1 items-center justify-center">
                        <div className="flex w-full max-w-sm flex-col gap-6">
                            <div className="flex flex-col gap-1.5">
                                <Text.Heading id={titleId}>
                                    Welcome back
                                </Text.Heading>
                                <p className="text-sm text-palette-accent/85">
                                    Sign in with your work email.
                                </p>
                            </div>
                            <SignInForm labelledBy={titleId} />
                            <p className="text-center text-sm text-palette-accent/85">
                                New to Acme?{" "}
                                <Link href="#sign-up">Create an account</Link>
                            </p>
                        </div>
                    </div>
                </div>
                <CoverPanel />
            </div>
            <Toast.Template.Simple />
        </Toast.Provider>
    );
}
