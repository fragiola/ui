// The block's fixtures: the choices the wizard offers, the checks each step
// runs, and the stand-in for the app's request. No network: the app
// replaces `createWorkspace` with its own.

export const TEAM_SIZES = ["Just me", "2–10", "11–50", "51–200", "200+"];

export const INVITE_ROLES = ["Member", "Admin", "Viewer"];

export type Plan = {
    id: string;
    name: string;
    price: string;
    description: string;
};

export const PLANS: Plan[] = [
    {
        id: "starter",
        name: "Starter",
        price: "Free",
        description: "Up to three people, ten GB of storage.",
    },
    {
        id: "pro",
        name: "Pro",
        price: "$24 a month",
        description: "Up to 10 people, 100 GB, email support.",
    },
    {
        id: "business",
        name: "Business",
        price: "$79 a month",
        description: "Unlimited people, SSO and an audit log.",
    },
];

/** The address a workspace's URL is under. */
export const DOMAIN = "acme.app/";
/** How many people one invitation reaches at most. */
export const MAX_INVITES = 10;

export type Setup = {
    name: string;
    slug: string;
    size: string | null;
    invites: string[];
    role: string;
    plan: string | null;
};

export const EMPTY_SETUP: Setup = {
    name: "",
    slug: "",
    size: null,
    invites: [],
    role: "Member",
    plan: null,
};

/** The URL a name suggests: lower case, words joined by hyphens. */
export const slugOf = (name: string) =>
    name
        .toLowerCase()
        .normalize("NFKD")
        .replace(/[^\w\s-]/g, "")
        .trim()
        .replace(/[\s_]+/g, "-")
        .replace(/-+/g, "-")
        .slice(0, 32);

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const isEmail = (text: string) => EMAIL.test(text);

export function detailsErrors(setup: Setup) {
    const errors: Partial<Record<"name" | "slug" | "size", string>> = {};
    if (!setup.name.trim()) errors.name = "Name the workspace.";
    if (setup.slug.length < 3)
        errors.slug = "Make the URL three characters or more.";
    else if (!/^[a-z0-9][a-z0-9-]*$/.test(setup.slug))
        errors.slug =
            "Use lower-case letters, digits and hyphens, starting with a letter or a digit.";
    if (!setup.size) errors.size = "Choose how many people will use it.";
    return errors;
}

export function planErrors(setup: Setup) {
    const errors: Partial<Record<"plan", string>> = {};
    if (!setup.plan) errors.plan = "Choose a plan to start with.";
    return errors;
}

/** Stands in for the app's request that creates the workspace. */
export function createWorkspace(_setup: Setup): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, 700));
}
