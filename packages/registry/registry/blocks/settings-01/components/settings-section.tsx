"use client";

import { type ReactNode, useId } from "react";
import { Text } from "#/atoms/text";
import type { SectionId } from "#/blocks/settings-01/components/section-nav";

// One section of the settings: its heading (where the nav moves the focus)
// and a sentence, then its cards. The nav finds it by `data-section`.
export function SettingsSection({
    id,
    title,
    description,
    children,
}: {
    id: SectionId;
    title: string;
    description: string;
    children: ReactNode;
}) {
    const titleId = useId();
    return (
        <section
            data-section={id}
            aria-labelledby={titleId}
            className="flex scroll-mt-1 flex-col gap-4"
        >
            <div className="flex flex-col gap-1">
                <Text.Heading
                    as="h2"
                    id={titleId}
                    tabIndex={-1}
                    className="outline-none"
                >
                    {title}
                </Text.Heading>
                <p className="text-sm text-palette-accent/85">{description}</p>
            </div>
            {children}
        </section>
    );
}
