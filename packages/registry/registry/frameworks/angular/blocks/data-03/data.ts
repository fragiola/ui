import type {
    FieldConfig,
    Group,
    JsonValue,
    QueryDocumentJson,
    QueryNode,
    Rule,
} from "@fragiola/query-builder-angular";

// The block's fixtures: the customers a segment selects from, the fields
// the builder offers over them, the saved segments, the check a rule runs,
// how a query selects a customer, and the stand-in for the app's request.
// No network: the app replaces `saveSegment` with its own, and the count
// and the rows with a request that runs the SQL on its database.

export const PLANS = ["Free", "Starter", "Pro", "Enterprise"] as const;
export const COUNTRIES = [
    "United States",
    "Brazil",
    "Portugal",
    "Germany",
    "Japan",
    "Australia",
] as const;

export type Plan = (typeof PLANS)[number];

export type Customer = {
    id: number;
    name: string;
    email: string;
    plan: Plan;
    country: (typeof COUNTRIES)[number];
    orders: number;
    /** dollars, whole */
    spent: number;
    /** ISO days (`2026-03-14`) */
    signedUp: string;
    lastOrder: string;
    newsletter: boolean;
};

/** An ISO day, `days` before today, in local time. */
const daysAgo = (days: number) => {
    const date = new Date();
    date.setDate(date.getDate() - days);
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${date.getFullYear()}-${month}-${day}`;
};

const FIRST = [
    "Ada",
    "Grace",
    "Alan",
    "Edsger",
    "Barbara",
    "Donald",
    "Frances",
    "Ken",
    "Margaret",
    "Dennis",
    "Radia",
    "John",
    "Katherine",
    "Tim",
];
const LAST = [
    "Lovelace",
    "Hopper",
    "Turing",
    "Dijkstra",
    "Liskov",
    "Knuth",
    "Allen",
    "Thompson",
    "Hamilton",
    "Ritchie",
    "Perlman",
    "Backus",
    "Johnson",
];

export const CUSTOMERS: Customer[] = Array.from({ length: 180 }, (_, i) => {
    const first = FIRST[i % FIRST.length] ?? "";
    const last = LAST[(i * 7) % LAST.length] ?? "";
    const plan = PLANS[(i * 5 + (i % 3)) % PLANS.length] ?? "Free";
    const orders = plan === "Free" ? i % 3 : 1 + ((i * 11) % 24);
    const ticket = { Free: 0, Starter: 40, Pro: 95, Enterprise: 310 }[plan];
    const signedUp = 30 + ((i * 37) % 720);
    return {
        id: i + 1,
        name: `${first} ${last}`,
        email: `${first}.${last}${i > 13 ? i : ""}@example.com`.toLowerCase(),
        plan,
        country: COUNTRIES[(i * 3 + (i % 4)) % COUNTRIES.length] ?? "Portugal",
        orders,
        spent: orders * ticket + ((i * 13) % 50),
        signedUp: daysAgo(signedUp),
        lastOrder: daysAgo(orders ? (i * 17) % Math.min(signedUp, 400) : 0),
        newsletter: i % 3 !== 1,
    };
});

const options = (values: readonly string[]) =>
    values.map((value) => ({ value, label: value }));

/** The builder's fields: a text, number, date, enum and boolean of each customer. */
export const FIELDS: readonly (FieldConfig & { label: string })[] = [
    { name: "name", label: "Name", datatype: "text" },
    { name: "email", label: "Email", datatype: "text" },
    { name: "plan", label: "Plan", datatype: "select", values: options(PLANS) },
    {
        name: "country",
        label: "Country",
        datatype: "select",
        values: options(COUNTRIES),
    },
    { name: "orders", label: "Orders", datatype: "number" },
    { name: "spent", label: "Total spent", datatype: "number" },
    { name: "signedUp", label: "Signed up", datatype: "date" },
    { name: "lastOrder", label: "Last order", datatype: "date" },
    { name: "newsletter", label: "Newsletter", datatype: "boolean" },
];

/** A value a rule cannot run without: nothing typed, or a list missing one. */
const missing = (value: JsonValue) =>
    value === "" ||
    (Array.isArray(value) &&
        (value.length === 0 || value.some((each) => each === "")));

/**
 * The check every node runs: a rule needs a value (a null check takes
 * none). An invalid rule is marked `data-invalid` and shown red.
 */
export const hasValue = (node: QueryNode) =>
    node.type !== "rule" || node.value === null || !missing(node.value);

export type Segment = {
    id: string;
    name: string;
    query: QueryDocumentJson;
};

export const NEW_SEGMENT: Segment = {
    id: "new",
    name: "",
    query: {
        version: 1,
        query: { type: "group", combinator: "and", rules: [] },
    },
};

export const SEGMENTS: Segment[] = [
    {
        id: "high-value",
        name: "High-value customers",
        query: {
            version: 1,
            query: {
                type: "group",
                combinator: "and",
                rules: [
                    {
                        type: "rule",
                        field: "spent",
                        operator: ">=",
                        value: 1000,
                    },
                    {
                        type: "rule",
                        field: "lastOrder",
                        operator: ">=",
                        value: daysAgo(180),
                    },
                    {
                        type: "group",
                        combinator: "or",
                        rules: [
                            {
                                type: "rule",
                                field: "plan",
                                operator: "=",
                                value: "Enterprise",
                            },
                            {
                                type: "rule",
                                field: "orders",
                                operator: ">",
                                value: 12,
                            },
                        ],
                    },
                ],
            },
        },
    },
    {
        id: "lapsed",
        name: "Lapsed paying customers",
        query: {
            version: 1,
            query: {
                type: "group",
                combinator: "and",
                rules: [
                    {
                        type: "rule",
                        field: "plan",
                        operator: "in",
                        value: ["Starter", "Pro"],
                    },
                    {
                        type: "rule",
                        field: "lastOrder",
                        operator: "<",
                        value: daysAgo(90),
                    },
                ],
            },
        },
    },
    {
        id: "newsletter-europe",
        name: "Newsletter readers outside Europe",
        query: {
            version: 1,
            query: {
                type: "group",
                combinator: "and",
                rules: [
                    {
                        type: "rule",
                        field: "newsletter",
                        operator: "=",
                        value: true,
                    },
                    {
                        type: "group",
                        combinator: "or",
                        not: true,
                        rules: [
                            {
                                type: "rule",
                                field: "country",
                                operator: "=",
                                value: "Portugal",
                            },
                            {
                                type: "rule",
                                field: "country",
                                operator: "=",
                                value: "Germany",
                            },
                        ],
                    },
                ],
            },
        },
    },
];

type Scalar = string | number | boolean | null;

const text = (value: unknown) => String(value ?? "").toLowerCase();

/**
 * How two values of a field compare (a number, or an ISO day as text):
 * negative, zero or positive; `null` when they do not compare.
 */
function compare(a: Scalar, b: JsonValue | undefined): number | null {
    if (typeof a === "number" && typeof b === "number") return a - b;
    if (typeof a === "string" && typeof b === "string")
        return a < b ? -1 : a > b ? 1 : 0;
    return null;
}

/** Whether a rule selects a value of the customer. */
function test(actual: Scalar, operator: string, value: JsonValue): boolean {
    const list = Array.isArray(value) ? value : [value];
    const order = compare(actual, value);
    switch (operator) {
        case "=":
            return actual === value;
        case "!=":
            return actual !== value;
        case "<":
            return order !== null && order < 0;
        case "<=":
            return order !== null && order <= 0;
        case ">":
            return order !== null && order > 0;
        case ">=":
            return order !== null && order >= 0;
        case "between":
        case "notBetween": {
            const [low, high] = list;
            const from = compare(actual, low);
            const to = compare(actual, high);
            // The bounds in either order: between them, whichever is lower.
            const inside =
                from !== null &&
                to !== null &&
                ((from >= 0 && to <= 0) || (from <= 0 && to >= 0));
            return operator === "between" ? inside : !inside;
        }
        case "in":
            return list.includes(actual);
        case "notIn":
            return !list.includes(actual);
        case "contains":
            return text(actual).includes(text(value));
        case "notContains":
            return !text(actual).includes(text(value));
        case "startsWith":
            return text(actual).startsWith(text(value));
        case "notStartsWith":
            return !text(actual).startsWith(text(value));
        case "endsWith":
            return text(actual).endsWith(text(value));
        case "notEndsWith":
            return !text(actual).endsWith(text(value));
        case "null":
            return actual === null || actual === "";
        case "notNull":
            return actual !== null && actual !== "";
        default:
            return true;
    }
}

/**
 * Whether a customer is in the segment: every rule of an AND group, one of
 * an OR group, NOT inverting a group. A disabled or muted node and a rule
 * still missing its value select everyone, as the formats leave them out.
 */
export function selects(customer: Customer, node: QueryNode | Group): boolean {
    if (node.disabled || node.muted) return true;
    if (node.type === "rule") {
        const rule = node as Rule;
        if (!hasValue(rule)) return true;
        const actual = customer[rule.field as keyof Customer] as Scalar;
        return test(actual, rule.operator, rule.value);
    }
    const active = node.rules.filter(
        (child) =>
            !child.disabled &&
            !child.muted &&
            (child.type === "group" || hasValue(child)),
    );
    const result =
        active.length === 0 ||
        (node.combinator === "or"
            ? active.some((child) => selects(customer, child))
            : active.every((child) => selects(customer, child)));
    return node.not ? !result : result;
}

/** Saves a segment. Stands in for the app's request. */
export function saveSegment(segment: Segment): Promise<Segment> {
    return new Promise((resolve) => setTimeout(() => resolve(segment), 500));
}

/** A dollar amount, whole. */
export const money = (value: number) =>
    value.toLocaleString("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 0,
    });

/** An ISO day as people read it: `Mar 14, 2026`. */
export const day = (iso: string) =>
    new Date(`${iso}T00:00:00`).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    });
