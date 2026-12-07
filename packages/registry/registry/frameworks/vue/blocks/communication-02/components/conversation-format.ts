import { TODAY } from "#/blocks/communication-02/data";

// The conversation list's text helpers (React's conversation-list.tsx
// exports them beside the component; a Vue SFC exports only its component).

export const initials = (name: string) =>
    name
        .split(" ")
        .map((part) => part.charAt(0))
        .join("")
        .slice(0, 2);

const time = new Intl.DateTimeFormat("en", {
    hour: "numeric",
    minute: "2-digit",
});

const day = new Intl.DateTimeFormat("en", { month: "short", day: "numeric" });

/** When a message was sent: "9:12 AM" today, else "Nov 27". */
export const formatTime = (iso: string) =>
    iso.startsWith(TODAY)
        ? time.format(new Date(iso))
        : day.format(new Date(iso));
