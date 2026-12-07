import type {
    GanttDocumentInput,
    GanttLink,
    GanttTask,
    ZoomLevel,
} from "@fragiola/gantt-angular";

// The block's fixtures: the people on the project, its plan (four phases of
// tasks and milestones, linked, its dates counted from this week's Monday
// so today always falls inside it), the zoom levels, the date helpers
// between the chart's `YYYY-MM-DD` values and the date pickers', and the
// check the task form runs. No network and no persistence: saving the plan
// is the app's (the chart's `gantt-json`).

export type Person = { value: string; label: string; initials: string };

export const PEOPLE: readonly Person[] = [
    { value: "maya", label: "Maya Chen", initials: "MC" },
    { value: "leo", label: "Leo Martins", initials: "LM" },
    { value: "priya", label: "Priya Shah", initials: "PS" },
    { value: "sam", label: "Sam Okafor", initials: "SO" },
    { value: "ines", label: "Ines Duarte", initials: "ID" },
];

export const personOf = (value: string | undefined) =>
    PEOPLE.find((person) => person.value === value);

/** What a task carries besides its dates: its name and who owns it. */
export type TaskData = { name: string; assignee?: string };

export const dataOf = (task: GanttTask | undefined): TaskData =>
    (task?.data as TaskData | undefined) ?? { name: task?.id ?? "" };

/** The phases, the plan's summaries, each with the palette of its bars. */
export const PHASES = [
    { id: "discovery", name: "Discovery", palette: "palette-blue" },
    { id: "design", name: "Design", palette: "palette-purple" },
    { id: "build", name: "Build", palette: "palette-green" },
    { id: "launch", name: "Launch", palette: "palette-orange" },
] as const;

export type PhaseId = (typeof PHASES)[number]["id"];

/** A task's bar palette: its phase's (its own, for a phase). */
export const paletteOf = (task: GanttTask) =>
    PHASES.find((phase) => phase.id === (task.parentId ?? task.id))?.palette;

// ─── Dates ──────────────────────────────────────────────────────────────────

/** A calendar date, as the date pickers hold it. */
export type PlainDate = { year: number; month: number; day: number };

const pad = (value: number) => String(value).padStart(2, "0");

/** `YYYY-MM-DD` of a calendar date. */
export const toIso = ({ year, month, day }: PlainDate) =>
    `${year}-${pad(month)}-${pad(day)}`;

/** The calendar date of `YYYY-MM-DD` (or of an RFC 3339 value's date). */
export const fromIso = (text: string): PlainDate => {
    const [year = 1970, month = 1, day = 1] = text
        .slice(0, 10)
        .split("-")
        .map(Number);
    return { year, month, day };
};

/** `YYYY-MM-DD`, `days` after another (counted in UTC: no daylight saving). */
export const addDays = (text: string, days: number) => {
    const { year, month, day } = fromIso(text);
    const date = new Date(Date.UTC(year, month - 1, day + days));
    return toIso({
        year: date.getUTCFullYear(),
        month: date.getUTCMonth() + 1,
        day: date.getUTCDate(),
    });
};

const SHORT = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
});

/** A day of `YYYY-MM-DD` as the reader says it: Mar 3. */
export const formatDay = (text: string) => {
    const { year, month, day } = fromIso(text);
    return SHORT.format(new Date(Date.UTC(year, month - 1, day)));
};

/** A task's dates as the reader says them: its end is exclusive. */
export const formatSpan = (start: string, end?: string) =>
    end && addDays(end, -1) !== start
        ? `${formatDay(start)} – ${formatDay(addDays(end, -1))}`
        : formatDay(start);

/** Today, by the reader's clock. */
export const today = () => {
    const now = new Date();
    return toIso({
        year: now.getFullYear(),
        month: now.getMonth() + 1,
        day: now.getDate(),
    });
};

/** This week's Monday: the plan counts its dates from it. */
const monday = () => {
    const now = new Date();
    return addDays(today(), -((now.getDay() + 6) % 7));
};

// ─── The plan ───────────────────────────────────────────────────────────────

export const PROJECT = "Website relaunch";

/** The plan, its dates counted in days from this week's Monday. */
export function startingPlan(): GanttDocumentInput {
    const base = monday();
    const day = (offset: number) => addDays(base, offset);
    const task = (
        id: string,
        parentId: PhaseId,
        name: string,
        from: number,
        to: number,
        progress: number,
        assignee: string,
    ) => ({
        id,
        parentId,
        type: "task" as const,
        start: day(from),
        end: day(to),
        progress,
        data: { name, assignee },
    });
    const milestone = (
        id: string,
        parentId: PhaseId,
        name: string,
        at: number,
    ) => ({
        id,
        parentId,
        type: "milestone" as const,
        start: day(at),
        data: { name },
    });
    const link = (fromTaskId: string, toTaskId: string): GanttLink => ({
        id: `${fromTaskId}-${toTaskId}`,
        fromTaskId,
        toTaskId,
        type: "finish-to-start",
    });
    return {
        version: 1,
        tasks: [
            ...PHASES.map((phase) => ({
                id: phase.id,
                type: "summary" as const,
                data: { name: phase.name },
            })),
            task("interviews", "discovery", "Interviews", -14, -9, 1, "priya"),
            task("audit", "discovery", "Analytics audit", -13, -8, 1, "leo"),
            milestone("sign-off", "discovery", "Sign-off", -8),
            task("wireframes", "design", "Wireframes", -8, -1, 1, "maya"),
            task("visual", "design", "Visual design", -1, 6, 0.4, "maya"),
            milestone("review", "design", "Design review", 6),
            task("content", "build", "Content writing", 1, 13, 0.3, "ines"),
            task("cms", "build", "CMS migration", 3, 15, 0.2, "sam"),
            task("front-end", "build", "Front end", 6, 20, 0, "leo"),
            task("qa", "build", "QA testing", 20, 27, 0, "priya"),
            task("campaign", "launch", "Campaign", 20, 27, 0, "ines"),
            milestone("go-live", "launch", "Go live", 27),
        ],
        links: [
            link("interviews", "sign-off"),
            link("audit", "sign-off"),
            link("sign-off", "wireframes"),
            link("wireframes", "visual"),
            link("visual", "review"),
            link("review", "front-end"),
            link("cms", "qa"),
            link("front-end", "qa"),
            link("content", "campaign"),
            link("qa", "go-live"),
            link("campaign", "go-live"),
        ],
        settings: {
            range: { start: day(-21), end: day(84) },
            snap: { unit: "day", step: 1 },
        },
    };
}

// ─── Zoom ───────────────────────────────────────────────────────────────────

/** The zoom levels, from the coarsest: a month, a week, a day per cell. */
export const ZOOMS = ["month", "week", "day"] as const;

export type Zoom = (typeof ZOOMS)[number];

export const ZOOM_LEVELS: readonly ZoomLevel[] = [
    {
        scales: [
            { unit: "year", step: 1 },
            { unit: "month", step: 1 },
        ],
        cellWidth: 240,
        minCellWidth: 160,
        maxCellWidth: 320,
    },
    {
        scales: [
            { unit: "month", step: 1 },
            { unit: "week", step: 1 },
        ],
        cellWidth: 80,
        minCellWidth: 56,
        maxCellWidth: 120,
    },
    {
        scales: [
            { unit: "month", step: 1 },
            { unit: "day", step: 1 },
        ],
        cellWidth: 36,
        minCellWidth: 28,
        maxCellWidth: 64,
    },
];

// ─── The task form ──────────────────────────────────────────────────────────

/** What the details drawer edits. */
export type TaskDraft = {
    name: string;
    assignee: string | null;
    /** the first and the last day, both inclusive (the pickers' range) */
    range: { start: PlainDate; end: PlainDate } | null;
    /** 0–100 */
    progress: number;
    phase: PhaseId;
    /** the links into the task the reader keeps */
    links: readonly string[];
};

export function validateTask(draft: TaskDraft, milestone: boolean) {
    const errors: Partial<Record<"name" | "range", string>> = {};
    if (!draft.name.trim()) errors.name = "Give the task a name.";
    if (!milestone && !draft.range) errors.range = "Choose its dates.";
    return errors;
}
