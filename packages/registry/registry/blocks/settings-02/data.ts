// The block's fixtures: the plans, the workspace's usage against its plan,
// the card on file, the invoices, the check the card form runs, and the
// stand-ins for the app's requests. No network: the app replaces
// `changePlan`, `savePaymentMethod` and `downloadInvoice` with its own.

export type Plan = {
    id: string;
    name: string;
    /** US dollars a month */
    price: number;
    description: string;
    features: string[];
};

export const PLANS: Plan[] = [
    {
        id: "starter",
        name: "Starter",
        price: 0,
        description: "For a person trying things out.",
        features: ["Three seats", "10 GB of storage", "Community support"],
    },
    {
        id: "pro",
        name: "Pro",
        price: 24,
        description: "For a team shipping every week.",
        features: ["10 seats", "100 GB of storage", "Email support"],
    },
    {
        id: "business",
        name: "Business",
        price: 79,
        description: "For an organization with its own rules.",
        features: [
            "Unlimited seats",
            "1,000 GB of storage",
            "SSO and audit log",
        ],
    },
];

export const CURRENT_PLAN = "pro";

export type Usage = {
    label: string;
    used: number;
    limit: number;
    unit: string;
};

export const USAGE: Usage[] = [
    { label: "Seats", used: 8, limit: 10, unit: "seats" },
    { label: "Storage", used: 62, limit: 100, unit: "GB" },
    { label: "API requests", used: 41_200, limit: 50_000, unit: "requests" },
];

export type PaymentCard = {
    holder: string;
    brand: string;
    last4: string;
    /** MM/YY */
    expiry: string;
};

export const CARD: PaymentCard = {
    holder: "Ada Lovelace",
    brand: "Visa",
    last4: "4242",
    expiry: "08/28",
};

export type Invoice = {
    id: string;
    date: string;
    plan: string;
    amount: number;
    status: "Paid" | "Due";
};

// A year of invoices, newest first: more than a page of the table.
export const INVOICES: Invoice[] = [
    {
        id: "INV-2048",
        date: "Nov 1, 2026",
        plan: "Pro",
        amount: 24,
        status: "Due",
    },
    {
        id: "INV-1987",
        date: "Oct 1, 2026",
        plan: "Pro",
        amount: 24,
        status: "Paid",
    },
    {
        id: "INV-1931",
        date: "Sep 1, 2026",
        plan: "Pro",
        amount: 24,
        status: "Paid",
    },
    {
        id: "INV-1876",
        date: "Aug 1, 2026",
        plan: "Starter",
        amount: 0,
        status: "Paid",
    },
    {
        id: "INV-1822",
        date: "Jul 1, 2026",
        plan: "Starter",
        amount: 0,
        status: "Paid",
    },
    {
        id: "INV-1769",
        date: "Jun 1, 2026",
        plan: "Starter",
        amount: 0,
        status: "Paid",
    },
    {
        id: "INV-1715",
        date: "May 1, 2026",
        plan: "Starter",
        amount: 0,
        status: "Paid",
    },
    {
        id: "INV-1660",
        date: "Apr 1, 2026",
        plan: "Starter",
        amount: 0,
        status: "Paid",
    },
    {
        id: "INV-1604",
        date: "Mar 1, 2026",
        plan: "Starter",
        amount: 0,
        status: "Paid",
    },
    {
        id: "INV-1551",
        date: "Feb 1, 2026",
        plan: "Starter",
        amount: 0,
        status: "Paid",
    },
    {
        id: "INV-1499",
        date: "Jan 1, 2026",
        plan: "Starter",
        amount: 0,
        status: "Paid",
    },
    {
        id: "INV-1446",
        date: "Dec 1, 2025",
        plan: "Starter",
        amount: 0,
        status: "Paid",
    },
];

export const money = (amount: number) =>
    new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
    }).format(amount);

export type CardDraft = {
    holder: string;
    number: string;
    expiry: string;
    cvc: string;
};

export function cardErrors(draft: CardDraft) {
    const errors: Partial<Record<keyof CardDraft, string>> = {};
    const digits = draft.number.replace(/\s/g, "");
    if (!draft.holder.trim()) errors.holder = "Enter the name on the card.";
    if (!/^\d{16}$/.test(digits))
        errors.number = "Enter the card number's sixteen digits.";
    const expiry = /^(\d{2})\/(\d{2})$/.exec(draft.expiry.trim());
    const month = Number(expiry?.[1]);
    if (!expiry || month < 1 || month > 12)
        errors.expiry = "Enter the expiry as MM/YY.";
    if (!/^\d{3,4}$/.test(draft.cvc))
        errors.cvc = "Enter the three or four digits on the back.";
    return errors;
}

const wait = (ms: number) =>
    new Promise<void>((resolve) => setTimeout(resolve, ms));

/** Stands in for the app's request that changes the plan. */
export function changePlan(_plan: string) {
    return wait(500);
}

/** Stands in for the app's request that stores a new card. */
export function savePaymentMethod(_draft: CardDraft) {
    return wait(500);
}

/** Stands in for the app's download of an invoice's PDF. */
export function downloadInvoice(_id: string) {
    return wait(300);
}
