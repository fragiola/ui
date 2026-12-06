"use client";

import {
    BellIcon,
    type LucideIcon,
    ShieldCheckIcon,
    TriangleAlertIcon,
    UserIcon,
} from "lucide-react";
import { menu } from "#/families/menu";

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
                            // The registry's navigation row; as wide as its label
                            // while the sections are a wrapping row.
                            className={menu.navItem({
                                class: "w-auto @3xl:w-full",
                            })}
                            onClick={() => onSelect(id)}
                        >
                            <Icon aria-hidden="true" />
                            {label}
                        </button>
                    </li>
                ))}
            </ul>
        </nav>
    );
}
