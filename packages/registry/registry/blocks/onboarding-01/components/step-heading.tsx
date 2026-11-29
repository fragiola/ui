"use client";

import { Text } from "#/atoms/text";

// A step's heading and its sentence. The wizard moves the focus to it when
// the step changes (`data-step-heading`), so a screen reader reads where it
// is.
export function StepHeading({
    index,
    id,
    title,
    description,
}: {
    index: number;
    id: string;
    title: string;
    description: string;
}) {
    return (
        <div className="flex flex-col gap-1">
            <Text.Heading
                as="h2"
                id={id}
                data-step-heading={index}
                tabIndex={-1}
                className="outline-none"
            >
                {title}
            </Text.Heading>
            <p className="text-sm text-palette-accent/85">{description}</p>
        </div>
    );
}
