import {
    BellIcon,
    type LucideIcon,
    ShieldCheckIcon,
    TriangleAlertIcon,
    UserIcon,
} from "@lucide/vue";

// The settings' sections, in order (React's section-nav.tsx exports them
// beside its component; a Vue SFC exports only its component).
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
