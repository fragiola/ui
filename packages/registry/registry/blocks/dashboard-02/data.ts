// The operations dashboard's fixtures: the services' load, the sprint's
// goals, a week of throughput, latency and errors, the activity feed and
// the on-call team. Made up and deterministic; the app replaces them with
// its own monitoring.

export const LOAD: { label: string; value: number }[] = [
    { label: "CPU", value: 62 },
    { label: "Memory", value: 71 },
    { label: "Storage", value: 48 },
    { label: "Bandwidth", value: 35 },
];

export const GOALS: { label: string; done: number; total: number }[] = [
    { label: "Sprint 24 issues", done: 18, total: 26 },
    { label: "Release checklist", done: 7, total: 10 },
    { label: "Incident follow-ups", done: 3, total: 5 },
];

export const WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export type Metric = {
    id: string;
    label: string;
    /** What the chart shows, for its caption. */
    caption: string;
    kind: "bar" | "line";
    series: { name: string; data: number[] }[];
};

export const METRICS: Metric[] = [
    {
        id: "throughput",
        label: "Throughput",
        caption: "Requests per second, daily average.",
        kind: "bar",
        series: [
            { name: "API", data: [820, 932, 901, 934, 1290, 1330, 1320] },
            { name: "Web", data: [620, 732, 701, 734, 1090, 1130, 1120] },
        ],
    },
    {
        id: "latency",
        label: "Latency",
        caption: "Milliseconds at the 50th and 95th percentile.",
        kind: "line",
        series: [
            { name: "p50", data: [42, 40, 45, 41, 39, 38, 40] },
            { name: "p95", data: [180, 172, 210, 168, 160, 158, 165] },
        ],
    },
    {
        id: "errors",
        label: "Errors",
        caption: "Failed requests per day.",
        kind: "bar",
        series: [{ name: "Errors", data: [12, 8, 31, 9, 6, 4, 5] }],
    },
];

export type Activity = {
    id: string;
    who: string;
    initials: string;
    what: string;
    when: string;
};

export const ACTIVITY: Activity[] = [
    {
        id: "a1",
        who: "Grace Hopper",
        initials: "GH",
        what: "deployed api 2.14.0 to production",
        when: "Just now",
    },
    {
        id: "a2",
        who: "Alan Turing",
        initials: "AT",
        what: "resolved the checkout latency alert",
        when: "Half an hour ago",
    },
    {
        id: "a3",
        who: "Katherine Johnson",
        initials: "KJ",
        what: "scaled the worker pool up",
        when: "An hour ago",
    },
    {
        id: "a4",
        who: "Ada Lovelace",
        initials: "AL",
        what: "opened an incident review for Wednesday",
        when: "This morning",
    },
    {
        id: "a5",
        who: "Grace Hopper",
        initials: "GH",
        what: "rotated the database credentials",
        when: "Yesterday",
    },
    {
        id: "a6",
        who: "Alan Turing",
        initials: "AT",
        what: "merged the rate limiter change",
        when: "Yesterday",
    },
];

export type Presence = "On call" | "Available" | "Away";

// More people than a page of the table.
export const TEAM: {
    name: string;
    initials: string;
    role: string;
    presence: Presence;
    tickets: number;
}[] = [
    {
        name: "Grace Hopper",
        initials: "GH",
        role: "Site reliability",
        presence: "On call",
        tickets: 4,
    },
    {
        name: "Alan Turing",
        initials: "AT",
        role: "Backend",
        presence: "Available",
        tickets: 7,
    },
    {
        name: "Katherine Johnson",
        initials: "KJ",
        role: "Infrastructure",
        presence: "Available",
        tickets: 2,
    },
    {
        name: "Ada Lovelace",
        initials: "AL",
        role: "Engineering manager",
        presence: "Away",
        tickets: 1,
    },
    {
        name: "Barbara Liskov",
        initials: "BL",
        role: "Backend",
        presence: "Available",
        tickets: 5,
    },
    {
        name: "Margaret Hamilton",
        initials: "MH",
        role: "Site reliability",
        presence: "On call",
        tickets: 3,
    },
    {
        name: "Dennis Ritchie",
        initials: "DR",
        role: "Infrastructure",
        presence: "Away",
        tickets: 0,
    },
    {
        name: "Frances Allen",
        initials: "FA",
        role: "Compilers",
        presence: "Available",
        tickets: 6,
    },
    {
        name: "Edsger Dijkstra",
        initials: "ED",
        role: "Backend",
        presence: "Available",
        tickets: 2,
    },
    {
        name: "Radia Perlman",
        initials: "RP",
        role: "Networking",
        presence: "On call",
        tickets: 4,
    },
];
