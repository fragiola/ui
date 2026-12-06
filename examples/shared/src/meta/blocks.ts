// The Blocks page this project declares (contract v1.9 §2): fragiola.com
// shows the blocks at /ui/blocks/ (Featured) and /ui/blocks/<category>/, a
// chip per page, each block in a live preview with its code and its install
// command. Pure data, like gallery.ts — site:export writes it out as
// project.json `blocks`, and the manifest gives every `level: "blocks"`
// example its `block` from it (examples/shared/scripts/build-manifest.ts).
//
// A block's category is never written per example: it is the prefix of the
// block's id (`authentication-02` → `authentication`), and it must be one of
// CATEGORIES (exampleBlock). Categories are in the chips' order, the catalog's
// (architecture §5, "Blocks"); `featured` is the Featured page's, in order.

export type BlockCategory = {
    id: string;
    title: string;
    description: string;
};

export type BlocksDeclaration = {
    title: string;
    description: string;
    categories: BlockCategory[];
    featured: string[];
};

export const BLOCKS: BlocksDeclaration = {
    title: "Blocks",
    description:
        "Ready-made screens built from Fragiola UI components: preview one at any width, read its code, then install it with one command and own the copy.",
    categories: [
        {
            id: "authentication",
            title: "Authentication",
            description:
                "Blocks for getting into an app: a sign-in card, a split sign-in, a sign-up, verifying an email with a code, and resetting a password.",
        },
        {
            id: "application-shell",
            title: "Application shell",
            description:
                "The frame an app lives in: a sidebar that collapses to icons, an inset sidebar with command search, a top navigation, and a file explorer.",
        },
        {
            id: "dashboard",
            title: "Dashboard",
            description:
                "Dashboards built from cards, charts and tables: analytics inside an application shell, and an operations overview.",
        },
        {
            id: "builder",
            title: "Builders",
            description:
                "Blocks where the user assembles the screen: a dashboard on Grid Layout, a form on Grid Layout and Splitter, a workspace on Dockable, and a workflow on Flow.",
        },
        {
            id: "data",
            title: "Data",
            description:
                "Blocks for managing records, files and reports: users on a Data Grid, a file manager, a segment on Query Builder and a report on Pivot Table.",
        },
        {
            id: "project",
            title: "Projects",
            description:
                "Blocks for running a project: a roadmap on a Gantt chart with its critical path, and a Kanban board whose cards move between columns.",
        },
        {
            id: "communication",
            title: "Communication",
            description:
                "Blocks for talking to people: an inbox in three resizable panes, and a chat with attachments and a typing indicator.",
        },
        {
            id: "settings",
            title: "Settings",
            description:
                "Blocks for an account's settings: the profile, notifications, security and danger zone of an account, and its billing.",
        },
        {
            id: "onboarding",
            title: "Onboarding",
            description:
                "A block for a first run: a workspace setup wizard on Steps, with the team to invite and a plan to choose.",
        },
        {
            id: "scheduling",
            title: "Scheduling",
            description:
                "Blocks for time: booking a slot in the guest's time zone, and a team calendar on Event Calendar with views, recurring events and drag.",
        },
    ],
    featured: [
        "dashboard-01",
        "builder-01",
        "builder-03",
        "scheduling-02",
        "project-01",
    ],
};

/**
 * A block example's `block` (contract v1.9 §5.3): its category, the prefix
 * of its id, and its registry item, the id itself. Throws when the prefix is
 * not a declared category.
 */
export function exampleBlock(id: string): { category: string; item: string } {
    const category = id.match(/^(.+)-\d+$/)?.[1];
    if (!BLOCKS.categories.some((entry) => entry.id === category)) {
        throw new Error(
            `block "${id}": "${category ?? id}" is not a category of examples/shared/src/meta/blocks.ts`,
        );
    }
    return { category: category as string, item: id };
}
