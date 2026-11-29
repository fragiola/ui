"use client";

import { CircleCheckIcon } from "lucide-react";
import { useEffect, useRef } from "react";
import { Clickable } from "#/atoms/clickable";
import { Text } from "#/atoms/text";
import { FeaturedIcon } from "#/ui/featured-icon";

// What a verified code ends in. Its heading takes the focus when it
// appears, so the keyboard lands on the news. `onContinue` is where the app
// moves on (its next route); here it starts the block over.
export function Verified({
    email,
    onContinue,
}: {
    email: string;
    onContinue: () => void;
}) {
    const heading = useRef<HTMLHeadingElement>(null);
    useEffect(() => heading.current?.focus(), []);
    return (
        <div className="flex flex-col items-center gap-4 px-6 text-center">
            <FeaturedIcon className="palette-green size-12">
                <CircleCheckIcon />
            </FeaturedIcon>
            <Text.Heading ref={heading} tabIndex={-1} className="outline-none">
                Email verified
            </Text.Heading>
            <p className="text-sm text-palette-accent/85">
                <span className="font-medium text-palette-contrast">
                    {email}
                </span>{" "}
                is confirmed. You can use it to sign in.
            </p>
            <Clickable.Button className="palette-neutral" onClick={onContinue}>
                Continue
            </Clickable.Button>
        </div>
    );
}
