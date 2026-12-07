import type { LayoutJson } from "@fragiola/dockable-angular";
import type { TreeJson } from "@fragiola/tree-angular";

// The block's fixtures: a small project (its folders and files, and what
// each file holds), the workspace a new visitor starts with, and the
// console's output. No file system and no persistence: where the files
// come from and where the layout is saved are the app's (the docs page has
// a snippet for the layout).

export type FileInfo = {
    name: string;
    path: string;
    language: string;
    source: string;
};

export const FILES: Record<string, FileInfo> = {
    app: {
        name: "app.tsx",
        path: "src/app.tsx",
        language: "TypeScript JSX",
        source: [
            "// The page: the header over the orders.",
            "export function App() {",
            "    return (",
            "        <>",
            '            <Header title="Orders" />',
            "            <Orders />",
            "        </>",
            "    );",
            "}",
        ].join("\n"),
    },
    orders: {
        name: "orders.tsx",
        path: "src/orders.tsx",
        language: "TypeScript JSX",
        source: [
            "// One row per order, from the store.",
            "export function Orders() {",
            "    const orders = useOrders();",
            "    return (",
            "        <ul>",
            "            {orders.map((order) => (",
            "                <li key={order.id}>{order.customer}</li>",
            "            ))}",
            "        </ul>",
            "    );",
            "}",
        ].join("\n"),
    },
    store: {
        name: "store.ts",
        path: "src/store.ts",
        language: "TypeScript",
        source: [
            "export type Order = { id: string; customer: string };",
            "",
            "const orders: Order[] = [",
            '    { id: "1042", customer: "Ada Lovelace" },',
            '    { id: "1043", customer: "Grace Hopper" },',
            "];",
            "",
            "export function useOrders() {",
            "    return orders;",
            "}",
        ].join("\n"),
    },
    header: {
        name: "header.tsx",
        path: "src/components/header.tsx",
        language: "TypeScript JSX",
        source: [
            "export function Header({ title }: { title: string }) {",
            "    return <h1>{title}</h1>;",
            "}",
        ].join("\n"),
    },
    readme: {
        name: "README.md",
        path: "README.md",
        language: "Markdown",
        source: [
            "# Orders",
            "",
            "Run the dev server and open the app:",
            "",
            "    pnpm dev",
        ].join("\n"),
    },
    package: {
        name: "package.json",
        path: "package.json",
        language: "JSON",
        source: [
            "{",
            '    "name": "orders",',
            '    "private": true,',
            '    "scripts": { "dev": "vite" }',
            "}",
        ].join("\n"),
    },
};

export type TreeTypes = { items: { folder: undefined; file: undefined } };

export const PROJECT: TreeJson<TreeTypes> = {
    version: 1,
    rootItemIds: ["src", "readme", "package"],
    items: {
        src: {
            kind: "folder",
            label: "src",
            childItemIds: ["components", "app", "orders", "store"],
        },
        components: {
            kind: "folder",
            label: "components",
            childItemIds: ["header"],
        },
        header: { kind: "file", label: "header.tsx" },
        app: { kind: "file", label: "app.tsx" },
        orders: { kind: "file", label: "orders.tsx" },
        store: { kind: "file", label: "store.ts" },
        readme: { kind: "file", label: "README.md" },
        package: { kind: "file", label: "package.json" },
    },
    expandedItemIds: ["src"],
};

export type DockTypes = {
    tabs: {
        file: { fileId: string };
        explorer: undefined;
        properties: undefined;
        console: undefined;
    };
};

export const fileTab = (fileId: string) => ({
    component: "file" as const,
    label: FILES[fileId]?.name ?? fileId,
    data: { fileId },
});

/** The border ids: Dockable names a border after its edge. */
export const BORDERS = {
    explorer: "border_start",
    properties: "border_end",
    console: "border_bottom",
} as const;

export const WORKSPACE: LayoutJson<DockTypes> = {
    version: 1,
    borders: [
        {
            location: "start",
            selected: 0,
            size: 220,
            children: [{ component: "explorer", label: "Explorer" }],
        },
        {
            location: "end",
            selected: 0,
            size: 240,
            children: [{ component: "properties", label: "Properties" }],
        },
        {
            location: "bottom",
            size: 140,
            children: [{ component: "console", label: "Console" }],
        },
    ],
    root: {
        type: "row",
        children: [
            {
                type: "tabset",
                children: [
                    fileTab("app"),
                    fileTab("orders"),
                    fileTab("readme"),
                ],
            },
        ],
    },
};

export const CONSOLE_LINES = [
    "$ pnpm dev",
    "VITE v7 ready in 412 ms",
    "Local: http://localhost:5173/",
    "page reload src/app.tsx",
];
