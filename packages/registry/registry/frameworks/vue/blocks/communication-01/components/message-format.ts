import { TODAY } from "#/blocks/communication-01/data";

// The message list's filter and words (React's message-list.tsx exports
// them beside the component; a Vue SFC exports only its component).

export type Show = "all" | "unread";

const time = new Intl.DateTimeFormat("en", {
    hour: "numeric",
    minute: "2-digit",
});
const date = new Intl.DateTimeFormat("en", { month: "short", day: "numeric" });

/** When a message came: the time today, else the day. */
export function formatWhen(iso: string): string {
    const when = new Date(iso);
    return iso.startsWith(TODAY) ? time.format(when) : date.format(when);
}
