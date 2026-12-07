// The block's fixtures: who is booked and for what, the time zones a guest
// may see the times in, the open slots of a date, the check the details
// form runs, and the stand-in for the app's request. No network: the app
// replaces `slotsOn` and `bookMeeting` with its own.

/** A calendar date, with no time zone (the Calendar's value). */
export type PlainDate = { year: number; month: number; day: number };

export const HOST = {
    name: "Grace Hopper",
    initials: "GH",
    role: "Head of Partnerships",
    meeting: "Intro call",
    minutes: 30,
    where: "Video call, the link comes by email",
};

// The zones a guest may pick, by city: too many to scroll through, so the
// picker searches them.
export type TimeZone = { id: string; label: string };

export const TIME_ZONES: TimeZone[] = [
    { id: "Pacific/Auckland", label: "Auckland" },
    { id: "Europe/Athens", label: "Athens" },
    { id: "Europe/Berlin", label: "Berlin" },
    { id: "America/Argentina/Buenos_Aires", label: "Buenos Aires" },
    { id: "Africa/Cairo", label: "Cairo" },
    { id: "America/Chicago", label: "Chicago" },
    { id: "America/Denver", label: "Denver" },
    { id: "Asia/Dubai", label: "Dubai" },
    { id: "Asia/Hong_Kong", label: "Hong Kong" },
    { id: "Pacific/Honolulu", label: "Honolulu" },
    { id: "Europe/Istanbul", label: "Istanbul" },
    { id: "Africa/Johannesburg", label: "Johannesburg" },
    { id: "Europe/Lisbon", label: "Lisbon" },
    { id: "Europe/London", label: "London" },
    { id: "America/Los_Angeles", label: "Los Angeles" },
    { id: "Europe/Madrid", label: "Madrid" },
    { id: "America/Mexico_City", label: "Mexico City" },
    { id: "Asia/Kolkata", label: "Mumbai" },
    { id: "Africa/Nairobi", label: "Nairobi" },
    { id: "America/New_York", label: "New York" },
    { id: "Europe/Paris", label: "Paris" },
    { id: "Atlantic/Reykjavik", label: "Reykjavík" },
    { id: "America/Sao_Paulo", label: "São Paulo" },
    { id: "Asia/Seoul", label: "Seoul" },
    { id: "Asia/Singapore", label: "Singapore" },
    { id: "Australia/Sydney", label: "Sydney" },
    { id: "Asia/Tokyo", label: "Tokyo" },
    { id: "America/Toronto", label: "Toronto" },
];

export const DEFAULT_ZONE = "Europe/London";

const fromDate = (date: Date): PlainDate => ({
    year: date.getFullYear(),
    month: date.getMonth() + 1,
    day: date.getDate(),
});

export const TODAY = fromDate(new Date());

export const addDays = (date: PlainDate, days: number) =>
    fromDate(new Date(date.year, date.month - 1, date.day + days));

/** The last date that can be booked: 60 days ahead. */
export const LAST_DAY = addDays(TODAY, 60);

/** Weekends are closed. */
export function isClosed(date: PlainDate) {
    const day = new Date(date.year, date.month - 1, date.day).getDay();
    return day === 0 || day === 6;
}

export type Slot = { id: string; start: Date; taken: boolean };

// The host's hours, in UTC: hours and minutes of each half-hour that opens.
const OPENINGS = [
    [9, 0],
    [9, 30],
    [10, 30],
    [11, 0],
    [13, 0],
    [14, 0],
    [15, 30],
    [16, 0],
] as const;

/** A date's slots, some already taken. Stands in for the app's request. */
export function slotsOn(date: PlainDate): Slot[] {
    return OPENINGS.map(([hour, minute], index) => {
        const start = new Date(
            Date.UTC(date.year, date.month - 1, date.day, hour, minute),
        );
        return {
            id: start.toISOString(),
            start,
            taken: (date.day + index) % 3 === 0,
        };
    });
}

/** A slot's time in a zone, and whether it falls on another day there. */
export function timeIn(slot: Slot, zone: string, date: PlainDate) {
    const time = new Intl.DateTimeFormat("en-US", {
        timeZone: zone,
        hour: "numeric",
        minute: "2-digit",
    }).format(slot.start);
    // The slot's date where the guest is, against the date picked.
    const parts = Object.fromEntries(
        new Intl.DateTimeFormat("en-US", {
            timeZone: zone,
            year: "numeric",
            month: "numeric",
            day: "numeric",
        })
            .formatToParts(slot.start)
            .map((part) => [part.type, Number(part.value)]),
    );
    const there = Date.UTC(
        parts["year"] ?? 0,
        (parts["month"] ?? 1) - 1,
        parts["day"] ?? 1,
    );
    const picked = Date.UTC(date.year, date.month - 1, date.day);
    const shift =
        there > picked ? " (next day)" : there < picked ? " (day before)" : "";
    return `${time}${shift}`;
}

/** A slot's date and time, in full, in a zone. */
export function whenIn(slot: Slot, zone: string) {
    return new Intl.DateTimeFormat("en-US", {
        timeZone: zone,
        dateStyle: "full",
        timeStyle: "short",
    }).format(slot.start);
}

export function formatDate(date: PlainDate) {
    return new Intl.DateTimeFormat("en-US", { dateStyle: "full" }).format(
        new Date(date.year, date.month - 1, date.day),
    );
}

export type Guest = { name: string; email: string; notes: string };

export const NO_GUEST: Guest = { name: "", email: "", notes: "" };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function guestErrors(guest: Guest) {
    const errors: Partial<Record<keyof Guest, string>> = {};
    if (!guest.name.trim()) errors.name = "Enter your name.";
    if (!guest.email.trim()) errors.email = "Enter your email.";
    else if (!EMAIL.test(guest.email.trim()))
        errors.email = "Enter a valid email address.";
    if (guest.notes.length > 500)
        errors.notes = "Keep it under 500 characters.";
    return errors;
}

/** Stands in for the app's request that books the slot. */
export function bookMeeting(_slot: Slot, _guest: Guest): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, 700));
}
