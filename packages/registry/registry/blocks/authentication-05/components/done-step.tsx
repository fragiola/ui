"use client";

import { CircleCheckIcon } from "lucide-react";
import { useId } from "react";
import { Clickable } from "#/atoms/clickable";
import { StepTitle } from "#/blocks/authentication-05/components/step-title";
import { Card } from "#/ui/card";
import { FeaturedIcon } from "#/ui/featured-icon";

// Step three: the password is set. `onSignIn` is where the app goes next
// (its sign-in route); here it starts the block over.
export function DoneStep({ onSignIn }: { onSignIn: () => void }) {
    const titleId = useId();
    return (
        <Card.Header className="justify-items-center gap-4 text-center">
            <FeaturedIcon className="palette-green size-12">
                <CircleCheckIcon />
            </FeaturedIcon>
            <StepTitle id={titleId} focus>
                Password reset
            </StepTitle>
            <Card.Description>
                Your password is changed. Sign in with the new one.
            </Card.Description>
            <Clickable.Button
                className="palette-neutral mt-2"
                onClick={onSignIn}
            >
                Back to sign in
            </Clickable.Button>
        </Card.Header>
    );
}
