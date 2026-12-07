import {
    type CalendarEventJson,
    type CalendarModel,
    createCalendarModel,
} from "@fragiola/calendar-angular";
import { dragAndDrop } from "@fragiola/calendar-angular/drag-and-drop";
import { nowIndicator } from "@fragiola/calendar-angular/now-indicator";
import { recurrence } from "@fragiola/calendar-angular/recurrence";
import { resize } from "@fragiola/calendar-angular/resize";
import { selection } from "@fragiola/calendar-angular/selection";

// The block's fixtures: the team's calendars and their palettes, a few
// weeks of events around today (a Monday week start, so any weekday shows
// the same week), the repeat options the event dialog offers, and the
// conversions between an event of the model and the dialog's draft. No
// network: the model lives in memory, and the app replaces
// `createTeamCalendar` with its own load.

/** The calendar's features: select a range, move, resize, now, repeat. */
export const FEATURES = [
    selection(),
    dragAndDrop(),
    resize(),
    nowIndicator(),
    recurrence(),
] as const;

export type TeamCalendarModel = CalendarModel<
    { events: Record<string, unknown>; calendar: unknown },
    typeof FEATURES
>;

/** The team's calendars, each with the palette its events and check box wear. */
export const CALENDARS = [
    { id: "team", title: "Team", palette: "palette-purple" },
    { id: "design", title: "Design", palette: "palette-blue" },
    { id: "engineering", title: "Engineering", palette: "palette-green" },
    { id: "time-off", title: "Time off", palette: "palette-orange" },
] as const;

export type CalendarId = (typeof CALENDARS)[number]["id"];

export const paletteOf = (calendarId: string | undefined) =>
    CALENDARS.find((calendar) => calendar.id === calendarId)?.palette;

// ─── Dates ──────────────────────────────────────────────────────────────────

/** A calendar date with no zone (the registry's date pickers' value). */
export type PlainDate = { year: number; month: number; day: number };
/** A wall-clock time (the registry's time fields' value). */
export type PlainTime = {
    hour: number;
    minute: number;
    second: number;
    millisecond: number;
};

const pad = (n: number) => String(n).padStart(2, "0");

const plainOf = (date: Date): PlainDate => ({
    year: date.getFullYear(),
    month: date.getMonth() + 1,
    day: date.getDate(),
});

/** `YYYY-MM-DD` of a plain date. */
export const isoDate = (date: PlainDate) =>
    `${date.year}-${pad(date.month)}-${pad(date.day)}`;

/** A plain date from `YYYY-MM-DD`. */
export const parseDate = (value: string): PlainDate => {
    const [year = 1970, month = 1, day = 1] = value
        .slice(0, 10)
        .split("-")
        .map(Number);
    return { year, month, day };
};

export const addDays = (date: PlainDate, days: number) =>
    plainOf(new Date(date.year, date.month - 1, date.day + days));

const timeOf = (hour: number, minute = 0): PlainTime => ({
    hour,
    minute,
    second: 0,
    millisecond: 0,
});

/** A local date and time as an RFC 3339 instant. */
const instant = (date: PlainDate, time: PlainTime) =>
    new Date(
        date.year,
        date.month - 1,
        date.day,
        time.hour,
        time.minute,
    ).toISOString();

export const today = () => plainOf(new Date());

// The Monday of this week, moved by `days`: the fixtures' anchor, so the
// week shown on any weekday holds the same events.
const monday = (days = 0) => {
    const now = new Date();
    return plainOf(
        new Date(
            now.getFullYear(),
            now.getMonth(),
            now.getDate() - ((now.getDay() + 6) % 7) + days,
        ),
    );
};

// ─── Events ─────────────────────────────────────────────────────────────────

// A timed event on a day of this week (Monday is 0), `HH:mm` to `HH:mm`.
function timed(
    id: string,
    title: string,
    calendarId: CalendarId,
    day: number,
    from: string,
    to: string,
    rule?: string,
): CalendarEventJson {
    const date = monday(day);
    const [fromHour = 0, fromMinute = 0] = from.split(":").map(Number);
    const [toHour = 0, toMinute = 0] = to.split(":").map(Number);
    return {
        id,
        title,
        calendarId,
        allDay: false,
        start: instant(date, timeOf(fromHour, fromMinute)),
        end: instant(date, timeOf(toHour, toMinute)),
        ...(rule ? { recurrence: { rule } } : {}),
    };
}

// An all-day event from a day of this week over `days` days.
function allDay(
    id: string,
    title: string,
    calendarId: CalendarId,
    day: number,
    days: number,
): CalendarEventJson {
    return {
        id,
        title,
        calendarId,
        allDay: true,
        start: isoDate(monday(day)),
        end: isoDate(monday(day + days)),
    };
}

const EVENTS: CalendarEventJson[] = [
    // Recurring: the on-call handoff every day and the stand-up every
    // weekday since four weeks ago, every Wednesday, every other Friday, and
    // the month's all-hands.
    timed(
        "on-call",
        "On-call handoff",
        "engineering",
        -28,
        "08:30",
        "09:00",
        "FREQ=DAILY",
    ),
    timed(
        "standup",
        "Stand-up",
        "engineering",
        -28,
        "09:30",
        "10:00",
        "FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR",
    ),
    timed(
        "critique",
        "Design critique",
        "design",
        -26,
        "14:00",
        "15:00",
        "FREQ=WEEKLY",
    ),
    timed(
        "retro",
        "Sprint retro",
        "team",
        -24,
        "16:00",
        "17:00",
        "FREQ=WEEKLY;INTERVAL=2",
    ),
    timed(
        "all-hands",
        "All-hands",
        "team",
        -21,
        "11:00",
        "12:00",
        "FREQ=MONTHLY",
    ),
    // This week.
    timed("planning", "Sprint planning", "team", 0, "10:30", "12:00"),
    timed("onboarding", "Onboarding", "team", 0, "14:00", "15:00"),
    timed("roadmap", "Roadmap review", "team", 1, "13:00", "14:30"),
    timed("research", "User interviews", "design", 1, "10:00", "11:30"),
    timed("pairing", "Pairing session", "engineering", 2, "11:00", "12:30"),
    timed("release", "Release 4.2", "engineering", 3, "15:00", "16:00"),
    timed("handoff", "Design handoff", "design", 3, "10:00", "11:00"),
    timed("demo", "Demo day", "team", 4, "13:30", "15:00"),
    // Multi-day: a sprint across the week, time off, an offsite next week.
    allDay("sprint", "Design sprint", "design", 1, 3),
    allDay("time-off-ines", "Inês out of office", "time-off", 3, 2),
    allDay("offsite", "Team offsite", "team", 9, 2),
    // Next week and the one before.
    timed("security", "Security review", "engineering", 7, "14:00", "15:30"),
    timed("workshop", "A11y workshop", "design", 8, "10:00", "12:00"),
    timed("launch", "Launch sync", "team", -5, "15:00", "16:00"),
    allDay("conference", "Conference", "time-off", 14, 3),
];

/** The calendar with its fixtures, on the week of today. */
export function createTeamCalendar(): TeamCalendarModel {
    return createCalendarModel(
        {
            version: 1,
            events: EVENTS,
            calendars: CALENDARS.map(({ id, title }) => ({ id, title })),
            settings: { firstDayOfWeek: 1, dayMaxEvents: 2 },
            view: { type: "week", anchorDate: isoDate(today()) },
        },
        { features: FEATURES },
    );
}

// ─── Repeat ─────────────────────────────────────────────────────────────────

/** What the dialog's Repeat offers: a label and the RRULE it writes. */
export const REPEATS = [
    { id: "none", label: "Does not repeat", rule: null },
    { id: "daily", label: "Every day", rule: "FREQ=DAILY" },
    {
        id: "weekdays",
        label: "Every weekday",
        rule: "FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR",
    },
    { id: "weekly", label: "Every week", rule: "FREQ=WEEKLY" },
    {
        id: "biweekly",
        label: "Every two weeks",
        rule: "FREQ=WEEKLY;INTERVAL=2",
    },
    { id: "monthly", label: "Every month", rule: "FREQ=MONTHLY" },
] as const;

export type RepeatId = (typeof REPEATS)[number]["id"] | "custom";

// ─── The dialog's draft ─────────────────────────────────────────────────────

export type EventDraft = {
    title: string;
    calendarId: string;
    allDay: boolean;
    /** the days, the end included */
    dates: { start: PlainDate; end: PlainDate } | null;
    /** a timed event's start on its first day and end on its last */
    times: { start: PlainTime; end: PlainTime } | null;
    repeat: RepeatId;
    /** an unknown rule of the event's, kept as it is */
    rule: string | null;
};

export type DraftErrors = Partial<
    Record<"title" | "dates" | "times" | "form", string>
>;

// The next hour from now (09:00 at the earliest, 22:00 at the latest),
// one hour long.
function nextHour(): EventDraft["times"] {
    const hour = Math.min(22, Math.max(9, new Date().getHours() + 1));
    return { start: timeOf(hour), end: timeOf(hour + 1) };
}

const wallClock = (value: string) => {
    const date = new Date(value);
    return {
        date: plainOf(date),
        time: timeOf(date.getHours(), date.getMinutes()),
    };
};

/** A new event's draft: today's next hour, or the range selected. */
export function newDraft(
    range?: { start: string; end: string; allDay: boolean } | undefined,
): EventDraft {
    const blank = {
        title: "",
        calendarId: "team",
        repeat: "none",
        rule: null,
    } as const;
    if (!range) {
        const day = today();
        return {
            ...blank,
            allDay: false,
            dates: { start: day, end: day },
            times: nextHour(),
        };
    }
    return { ...blank, ...spanOf(range) };
}

// The dialog's dates and times of a span of the model's.
function spanOf({
    start,
    end,
    allDay,
}: {
    start: string;
    end: string;
    allDay: boolean;
}): Pick<EventDraft, "allDay" | "dates" | "times"> {
    if (allDay) {
        const first = parseDate(start);
        return {
            allDay,
            dates: { start: first, end: addDays(parseDate(end), -1) },
            times: nextHour(),
        };
    }
    const from = wallClock(start);
    const to = wallClock(end);
    return {
        allDay,
        dates: { start: from.date, end: to.date },
        times: { start: from.time, end: to.time },
    };
}

/** The draft of an occurrence of the model's (its own times, its event's rest). */
export function draftOf(
    model: TeamCalendarModel,
    occurrenceId: string,
): EventDraft | null {
    const occurrence = model.get("occurrence-by", { id: occurrenceId });
    const event =
        occurrence && model.get("event-by", { id: occurrence.eventId });
    if (!occurrence || !event) return null;
    const rule = event.recurrence?.rule ?? null;
    const known = REPEATS.find((repeat) => repeat.rule === rule);
    return {
        title: occurrence.title ?? event.title,
        calendarId: event.calendarId ?? "team",
        repeat: known?.id ?? "custom",
        rule,
        ...spanOf(occurrence),
    };
}

/** The draft's start and end as the model writes them. */
export function spanOfDraft(draft: EventDraft) {
    const { dates, times } = draft;
    if (!dates) return null;
    if (draft.allDay) {
        return {
            allDay: true,
            start: isoDate(dates.start),
            end: isoDate(addDays(dates.end, 1)),
        };
    }
    if (!times) return null;
    return {
        allDay: false,
        start: instant(dates.start, times.start),
        end: instant(dates.end, times.end),
    };
}

/** The draft's rule: the option's, or the event's own unknown one. */
export const ruleOf = (draft: EventDraft) =>
    draft.repeat === "custom"
        ? draft.rule
        : (REPEATS.find((repeat) => repeat.id === draft.repeat)?.rule ?? null);

/** What keeps the draft from saving, by field. */
export function draftErrors(draft: EventDraft): DraftErrors {
    const errors: DraftErrors = {};
    if (!draft.title.trim()) errors.title = "Give the event a title.";
    else if (draft.title.length > 80)
        errors.title = "Keep the title under 80 characters.";
    if (!draft.dates) errors.dates = "Pick the event's days.";
    if (!draft.allDay) {
        const span = spanOfDraft(draft);
        if (!draft.times) errors.times = "Type a start and an end time.";
        else if (span && Date.parse(span.end) <= Date.parse(span.start))
            errors.times = "The event must end after it starts.";
    }
    return errors;
}

// ─── Text ───────────────────────────────────────────────────────────────────
// The package renders no text: titles and times are the model's data.

/** An occurrence's title: its own when renamed alone, else its event's. */
export function titleOf(model: TeamCalendarModel, occurrenceId: string) {
    const occurrence = model.get("occurrence-by", { id: occurrenceId });
    if (occurrence?.title !== undefined) return occurrence.title;
    if (!occurrence) return "";
    return model.get("event-by", { id: occurrence.eventId })?.title ?? "";
}

const TIME = new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
});
const DAY = new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
});

/** A timed span's times (`9:30 – 10:00 AM`). */
export const timesOf = (start: string, end: string) =>
    TIME.formatRange(Date.parse(start), Date.parse(end));

/** A span in words: its day (or days) and its times. */
export function whenOf({
    start,
    end,
    allDay,
}: {
    start: string;
    end: string;
    allDay: boolean;
}) {
    if (allDay) {
        const first = parseDate(start);
        const last = addDays(parseDate(end), -1);
        const day = (date: PlainDate) =>
            DAY.format(new Date(date.year, date.month - 1, date.day));
        return isoDate(first) === isoDate(last)
            ? `${day(first)}, all day`
            : `${day(first)} – ${day(last)}, all day`;
    }
    return `${DAY.format(Date.parse(start))}, ${timesOf(start, end)}`;
}

/** A plain date for the date pickers' triggers (Mon, Dec 7). */
export const formatDay = (date: PlainDate) =>
    DAY.format(new Date(date.year, date.month - 1, date.day));
