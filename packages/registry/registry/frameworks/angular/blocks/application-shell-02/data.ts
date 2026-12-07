import {
    LucideBarChart3,
    LucideFolderKanban,
    type LucideIconInput,
    LucideInbox,
    LucideSettings,
    LucideUsers,
} from "@lucide/angular";

// The shell's fixtures: the teams to switch between and the pages of the
// sidebar. A group holds items; an item is a page, or opens the pages under
// it. No router: a page is an id the shell keeps in its state.

export type Team = { id: string; name: string; plan: string; initial: string };

export const TEAMS: Team[] = [
    { id: "acme", name: "Acme Inc", plan: "Enterprise", initial: "A" },
    { id: "globex", name: "Globex", plan: "Startup", initial: "G" },
    { id: "initech", name: "Initech", plan: "Free", initial: "I" },
];

export type Page = { id: string; title: string };

export type NavItem = {
    id: string;
    title: string;
    icon: LucideIconInput;
    /** The pages it opens; an item without them is a page itself. */
    pages?: Page[];
};

export type NavGroup = { id: string; label: string; items: NavItem[] };

export const GROUPS: NavGroup[] = [
    {
        id: "workspace",
        label: "Workspace",
        items: [
            { id: "inbox", title: "Inbox", icon: LucideInbox },
            {
                id: "projects",
                title: "Projects",
                icon: LucideFolderKanban,
                pages: [
                    { id: "website", title: "Website redesign" },
                    { id: "mobile", title: "Mobile app" },
                    { id: "brand", title: "Brand refresh" },
                ],
            },
            {
                id: "reports",
                title: "Reports",
                icon: LucideBarChart3,
                pages: [
                    { id: "revenue", title: "Revenue" },
                    { id: "retention", title: "Retention" },
                ],
            },
        ],
    },
    {
        id: "organization",
        label: "Organization",
        items: [
            { id: "members", title: "Members", icon: LucideUsers },
            {
                id: "settings",
                title: "Settings",
                icon: LucideSettings,
                pages: [
                    { id: "general", title: "General" },
                    { id: "billing", title: "Billing" },
                    { id: "security", title: "Security" },
                ],
            },
        ],
    },
];

/** Every page, with the item and the group it is under. */
export const PAGES = GROUPS.flatMap((group) =>
    group.items.flatMap((item) =>
        (item.pages ?? [{ id: item.id, title: item.title }]).map((page) => ({
            ...page,
            item,
            group,
        })),
    ),
);

export type PageEntry = (typeof PAGES)[number];

export function pageOf(id: string): PageEntry {
    return PAGES.find((page) => page.id === id) ?? (PAGES[0] as PageEntry);
}
