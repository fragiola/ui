"use client";

import { useRef, useState } from "react";
import { Text } from "#/atoms/text";
import { DangerSection } from "#/blocks/settings-01/components/danger-section";
import { NotificationsSection } from "#/blocks/settings-01/components/notifications-section";
import { ProfileSection } from "#/blocks/settings-01/components/profile-section";
import {
    SECTIONS,
    type SectionId,
    SectionNav,
} from "#/blocks/settings-01/components/section-nav";
import { SecuritySection } from "#/blocks/settings-01/components/security-section";
import { cn } from "#/lib/cn";
import { Toast } from "#/ui/toast";

// Settings 01 — an account's settings: a section nav beside the sections
// (profile with an avatar upload, notification switches, security with the
// password, two-factor authentication and the sessions, and the danger
// zone). The sections scroll inside the block; the nav scrolls to one,
// moves the focus to its heading and follows the scroll. Every form ends in
// a toast, on the fixtures in `data.ts`. Mount it in the app's settings
// route: it fills the height it is given. Narrower than 48rem the nav goes
// above the sections.
//
// The one prop is `className`, the palette channel (`palette-surface-blue`).
export function Settings01({ className }: { className?: string }) {
    return (
        <Toast.Provider>
            <div
                className={cn(
                    "palette-surface @container flex h-full min-h-0 w-full flex-col bg-palette-base text-palette-contrast",
                    className,
                )}
            >
                <AccountSettings />
            </div>
            <Toast.Template.Simple />
        </Toast.Provider>
    );
}

function AccountSettings() {
    const scroller = useRef<HTMLDivElement>(null);
    const [current, setCurrent] = useState<SectionId>("profile");

    // The section whose top has passed the scroller's top is current; the
    // last one once the scroller reaches its end.
    const follow = () => {
        const box = scroller.current;
        if (!box) return;
        const top = box.getBoundingClientRect().top;
        let found: SectionId = SECTIONS[0].id;
        for (const { id } of SECTIONS) {
            const section = box.querySelector(`[data-section="${id}"]`);
            if (section && section.getBoundingClientRect().top - top <= 32)
                found = id;
        }
        if (box.scrollTop + box.clientHeight >= box.scrollHeight - 2)
            found = "danger";
        setCurrent(found);
    };

    const go = (id: SectionId) => {
        const heading = scroller.current?.querySelector<HTMLElement>(
            `[data-section="${id}"] h2`,
        );
        heading?.scrollIntoView({ block: "start" });
        heading?.focus({ preventScroll: true });
        setCurrent(id);
    };

    return (
        <div className="mx-auto flex min-h-0 w-full max-w-6xl flex-1 flex-col gap-4 p-4 @3xl:flex-row @3xl:gap-8 @3xl:p-8">
            <div className="flex shrink-0 flex-col gap-4 @3xl:w-48">
                <header className="flex flex-col gap-1">
                    <Text.Heading>Settings</Text.Heading>
                    <p className="text-sm text-palette-accent/85">
                        Your account and how it reaches you.
                    </p>
                </header>
                <SectionNav current={current} onSelect={go} />
            </div>
            <div
                ref={scroller}
                onScroll={follow}
                className="flex min-h-0 flex-1 flex-col gap-8 overflow-y-auto p-1"
            >
                <ProfileSection />
                <NotificationsSection />
                <SecuritySection />
                <DangerSection />
            </div>
        </div>
    );
}
