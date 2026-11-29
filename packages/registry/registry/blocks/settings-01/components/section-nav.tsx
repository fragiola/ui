"use client";

import {
    BellIcon,
    type LucideIcon,
    ShieldCheckIcon,
    TriangleAlertIcon,
    UserIcon,
} from "lucide-react";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";

export const SECTIONS = [
    { id: "profile", label: "Profile", icon: UserIcon },
    { id: "notifications", label: "Notifications", icon: BellIcon },
    { id: "security", label: "Security", icon: ShieldCheckIcon },
    { id: "danger", label: "Danger zone", icon: TriangleAlertIcon },
] as const satisfies readonly {
    id: string;
    label: string;
    icon: LucideIcon;
}[];

export type SectionId = (typeof SECTIONS)[number]["id"];

const item = cn(
    foundation.focus(),
    foundation.hover(),
    foundation.current(),
    "flex items-center gap-2 rounded-md px-2 py-1.5 text-start text-sm transition-colors duration-150 @3xl:w-full",
);

// The sections, the one in view marked current. A press scrolls to its
// section (`onSelect`). A column beside the sections from 48rem, a row that
// wraps above them below.
export function SectionNav({
    current,
    onSelect,
}: {
    current: SectionId;
    onSelect: (id: SectionId) => void;
}) {
    return (
        <nav aria-label="Settings sections">
            <ul className="flex flex-wrap gap-1 @3xl:flex-col @3xl:gap-0.5">
                {SECTIONS.map(({ id, label, icon: Icon }) => (
                    <li key={id}>
                        <button
                            type="button"
                            aria-current={id === current || undefined}
                            className={item}
                            onClick={() => onSelect(id)}
                        >
                            <Icon
                                aria-hidden="true"
                                className="size-icon shrink-0"
                            />
                            {label}
                        </button>
                    </li>
                ))}
            </ul>
        </nav>
    );
}
