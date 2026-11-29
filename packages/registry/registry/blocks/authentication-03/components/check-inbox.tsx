"use client";

import { MailCheckIcon } from "lucide-react";
import { useEffect, useRef } from "react";
import { Clickable } from "#/atoms/clickable";
import { Text } from "#/atoms/text";
import { FeaturedIcon } from "#/ui/featured-icon";

// What a valid sign-up ends in: the address the link went to and a way
// back. Its heading takes the focus when it appears, so a keyboard or
// screen reader user lands on the news instead of on a button that is gone.
export function CheckInbox({
    email,
    onBack,
}: {
    email: string;
    onBack: () => void;
}) {
    const heading = useRef<HTMLHeadingElement>(null);
    useEffect(() => heading.current?.focus(), []);
    return (
        <div className="flex flex-col items-center gap-4 px-6 text-center">
            <FeaturedIcon className="palette-green size-12">
                <MailCheckIcon />
            </FeaturedIcon>
            <Text.Heading ref={heading} tabIndex={-1} className="outline-none">
                Check your inbox
            </Text.Heading>
            <p className="text-sm text-palette-accent/85">
                We sent a link to{" "}
                <span className="font-medium text-palette-contrast">
                    {email}
                </span>
                . Open it to finish creating your account.
            </p>
            <Clickable.Button variant="outline" onClick={onBack}>
                Use another email
            </Clickable.Button>
        </div>
    );
}
