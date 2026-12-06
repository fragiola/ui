// The block's fixtures: the team, the labels and their palettes, the
// board's columns with their work-in-progress limits, the sprint's cards
// (their due dates counted from today) and the helpers that move, add and
// filter cards. No network and no persistence: saving the board is the
// app's.

export type Person = { id: string; name: string; initials: string };

export const PEOPLE: readonly Person[] = [
    { id: "maya", name: "Maya Chen", initials: "MC" },
    { id: "leo", name: "Leo Martins", initials: "LM" },
    { id: "priya", name: "Priya Shah", initials: "PS" },
    { id: "sam", name: "Sam Okafor", initials: "SO" },
];

export const personOf = (id: string) =>
    PEOPLE.find((person) => person.id === id);

/** A label's palette: known labels have one, any other is neutral. */
const LABEL_PALETTES: Record<string, string> = {
    bug: "palette-rose",
    feature: "palette-blue",
    design: "palette-purple",
    docs: "palette-green",
    infra: "palette-orange",
};

export const labelPalette = (label: string) =>
    LABEL_PALETTES[label.toLowerCase()];

export const COLUMNS = [
    { id: "backlog", name: "Backlog", limit: undefined },
    { id: "progress", name: "In progress", limit: 3 },
    { id: "review", name: "Review", limit: 2 },
    { id: "done", name: "Done", limit: undefined },
] as const satisfies readonly {
    id: string;
    name: string;
    limit: number | undefined;
}[];

export type ColumnId = (typeof COLUMNS)[number]["id"];

export const COLUMN_IDS: readonly ColumnId[] = COLUMNS.map(
    (column) => column.id,
);

export const columnName = (id: ColumnId) =>
    COLUMNS.find((column) => column.id === id)?.name ?? id;

/** A calendar date, as the date picker holds it. */
export type PlainDate = { year: number; month: number; day: number };

const fromDate = (date: Date): PlainDate => ({
    year: date.getFullYear(),
    month: date.getMonth() + 1,
    day: date.getDate(),
});

export const TODAY = fromDate(new Date());

export const addDays = (date: PlainDate, days: number) =>
    fromDate(new Date(date.year, date.month - 1, date.day + days));

const toDate = ({ year, month, day }: PlainDate) =>
    new Date(year, month - 1, day);

/** Days from today to `date` (negative: past). */
export const daysFromToday = (date: PlainDate) =>
    Math.round((toDate(date).getTime() - toDate(TODAY).getTime()) / 86_400_000);

const SHORT = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
});

export const formatDue = (date: PlainDate) => SHORT.format(toDate(date));

export type Card = {
    id: string;
    title: string;
    description: string;
    labels: readonly string[];
    assignees: readonly string[];
    due: PlainDate | null;
};

export type Board = Record<ColumnId, readonly Card[]>;

const card = (
    id: string,
    title: string,
    labels: string[],
    assignees: string[],
    due: number | null,
    description = "",
): Card => ({
    id,
    title,
    description,
    labels,
    assignees,
    due: due === null ? null : addDays(TODAY, due),
});

export const START: Board = {
    backlog: [
        card("c1", "Offline mode for the inbox", ["Feature"], ["leo"], 12),
        card("c2", "Dark mode icons look blurry", ["Bug", "Design"], [], 9),
        card("c3", "Document the sync API", ["Docs"], ["priya"], null),
        card("c4", "Move image uploads to the CDN", ["Infra"], ["sam"], 15),
    ],
    progress: [
        card(
            "c5",
            "Onboarding checklist",
            ["Feature", "Design"],
            ["maya", "leo"],
            3,
            "Three steps on first launch: profile, team, first project.",
        ),
        card("c6", "Crash when a photo is rotated", ["Bug"], ["sam"], 1),
    ],
    review: [
        card("c7", "Search results paging", ["Feature"], ["priya"], 2),
        card("c8", "Settings screen copy", ["Docs", "Design"], ["maya"], -1),
    ],
    done: [
        card("c9", "Push notification opt-in", ["Feature"], ["leo"], -3),
        card("c10", "Upgrade the build tooling", ["Infra"], ["sam"], -5),
    ],
};

/** Where a card is: its column and its place in it. */
export function findCard(board: Board, id: string) {
    for (const column of COLUMN_IDS) {
        const index = board[column].findIndex((each) => each.id === id);
        if (index >= 0) return { column, index, card: board[column][index] };
    }
    return undefined;
}

/**
 * The board with card `id` moved into `column`, before the card it lands on
 * among the ones shown (`shown`, the column's cards the filters let through,
 * without the moved one), at `index`; past the last shown one, after it.
 * With no filter, `shown` is the whole column and this is a plain move.
 */
export function moveCard(
    board: Board,
    id: string,
    column: ColumnId,
    index: number,
    shown: readonly Card[],
): Board {
    const from = findCard(board, id);
    if (!from?.card) return board;
    const moved = from.card;
    const next = {
        ...board,
        [from.column]: board[from.column].filter((each) => each.id !== id),
    };
    const target = next[column];
    const others = shown.filter((each) => each.id !== id);
    const before = others[index];
    const last = others.at(-1);
    let at = target.length;
    if (before) at = target.findIndex((each) => each.id === before.id);
    else if (last) at = target.findIndex((each) => each.id === last.id) + 1;
    next[column] = [...target.slice(0, at), moved, ...target.slice(at)];
    return next;
}

let created = 0;

/** A new card's id, unique on this page. */
export const newCardId = () => `new-${++created}`;

export const newCard = (title: string): Card => ({
    id: newCardId(),
    title,
    description: "",
    labels: [],
    assignees: [],
    due: null,
});

export type Filters = { query: string; people: readonly string[] };

export const NO_FILTERS: Filters = { query: "", people: [] };

export function matches(card: Card, { query, people }: Filters) {
    const text = query.trim().toLowerCase();
    return (
        (!text ||
            card.title.toLowerCase().includes(text) ||
            card.labels.some((label) => label.toLowerCase().includes(text))) &&
        (people.length === 0 ||
            card.assignees.some((person) => people.includes(person)))
    );
}
