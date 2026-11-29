// The shell's fixtures: the pages of the top navigation (a link, or a menu
// of the pages under it), the signed-in user and the notifications. No
// router: a page is an id the shell keeps in its state.

export type Page = { id: string; title: string; description: string };

export type NavEntry =
    | { kind: "link"; page: Page }
    | { kind: "menu"; label: string; pages: Page[] };

export const NAV: NavEntry[] = [
    {
        kind: "link",
        page: {
            id: "home",
            title: "Home",
            description: "What changed since your last visit.",
        },
    },
    {
        kind: "menu",
        label: "Projects",
        pages: [
            {
                id: "website",
                title: "Website redesign",
                description: "The new marketing site, due in March.",
            },
            {
                id: "mobile",
                title: "Mobile app",
                description: "The iOS and Android release train.",
            },
            {
                id: "brand",
                title: "Brand refresh",
                description: "The logo, the type and the colours.",
            },
        ],
    },
    {
        kind: "link",
        page: {
            id: "team",
            title: "Team",
            description: "Who works here and what they are on.",
        },
    },
    {
        kind: "menu",
        label: "Reports",
        pages: [
            {
                id: "revenue",
                title: "Revenue",
                description: "Income by month and by plan.",
            },
            {
                id: "retention",
                title: "Retention",
                description: "Who stays, and for how long.",
            },
        ],
    },
];

/** The account's own pages, reached from the avatar's menu. */
export const ACCOUNT: Page[] = [
    {
        id: "profile",
        title: "Profile",
        description: "Your name, photo and contact details.",
    },
    {
        id: "settings",
        title: "Settings",
        description: "Notifications, language and security.",
    },
];

export const PAGES: Page[] = [
    ...NAV.flatMap((entry) =>
        entry.kind === "link" ? [entry.page] : entry.pages,
    ),
    ...ACCOUNT,
];

export function pageOf(id: string): Page {
    return PAGES.find((page) => page.id === id) ?? (PAGES[0] as Page);
}

export const USER = {
    name: "Ada Lovelace",
    email: "ada@example.com",
    initials: "AL",
};

export type Notice = {
    id: string;
    who: string;
    initials: string;
    what: string;
    when: string;
};

export const NOTICES: Notice[] = [
    {
        id: "n1",
        who: "Grace Hopper",
        initials: "GH",
        what: "commented on Website redesign",
        when: "Just now",
    },
    {
        id: "n2",
        who: "Alan Turing",
        initials: "AT",
        what: "assigned you to the Mobile app release",
        when: "An hour ago",
    },
    {
        id: "n3",
        who: "Katherine Johnson",
        initials: "KJ",
        what: "shared the Retention report",
        when: "Yesterday",
    },
];
