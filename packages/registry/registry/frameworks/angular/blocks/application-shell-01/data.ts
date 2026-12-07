import {
    LucideBarChart3,
    LucideFileText,
    type LucideIconInput,
    LucideLayoutDashboard,
    LucideSettings,
    LucideShoppingCart,
    LucideUsers,
} from "@lucide/angular";

// The shell's fixtures: the workspace, the signed-in user and the pages of
// the sidebar, in its groups. No router: a page is an id the shell keeps in
// its state; the app maps each one to a route of its own.

export type PageId =
    | "overview"
    | "analytics"
    | "orders"
    | "customers"
    | "reports"
    | "settings";

export type Page = {
    id: PageId;
    title: string;
    /** The sidebar group it is in, the breadcrumb's first step. */
    section: string;
    icon: LucideIconInput;
    /** What the page is for, under its title. */
    description: string;
    /** A count beside the item (new orders). */
    badge?: number;
};

export const WORKSPACE = { name: "Acme Inc", plan: "Pro plan", initial: "A" };

export const USER = {
    name: "Ada Lovelace",
    email: "ada@example.com",
    initials: "AL",
};

export const NAV: { label: string; pages: Page[] }[] = [
    {
        label: "Platform",
        pages: [
            {
                id: "overview",
                title: "Overview",
                section: "Platform",
                icon: LucideLayoutDashboard,
                description: "How the store is doing today.",
            },
            {
                id: "analytics",
                title: "Analytics",
                section: "Platform",
                icon: LucideBarChart3,
                description: "Visitors, conversion and revenue over time.",
            },
            {
                id: "orders",
                title: "Orders",
                section: "Platform",
                icon: LucideShoppingCart,
                description: "Every order, from checkout to delivery.",
                badge: 4,
            },
            {
                id: "customers",
                title: "Customers",
                section: "Platform",
                icon: LucideUsers,
                description: "The people who bought from the store.",
            },
        ],
    },
    {
        label: "Workspace",
        pages: [
            {
                id: "reports",
                title: "Reports",
                section: "Workspace",
                icon: LucideFileText,
                description: "Exports and scheduled summaries.",
            },
            {
                id: "settings",
                title: "Settings",
                section: "Workspace",
                icon: LucideSettings,
                description: "The workspace, its members and billing.",
            },
        ],
    },
];

export const PAGES: Page[] = NAV.flatMap((group) => group.pages);

export function pageOf(id: PageId): Page {
    return PAGES.find((page) => page.id === id) ?? (PAGES[0] as Page);
}
