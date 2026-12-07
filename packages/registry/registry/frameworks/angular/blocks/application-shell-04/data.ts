import type { TreeJson } from "@fragiola/tree-angular";

// The explorer's fixtures: a project's folders and files, each file with
// the text the editor shows. A folder opens from the tree; a file opens in
// a tab. The app replaces them with its own files.

export type ExplorerTypes = {
    items: { folder: undefined; file: { text: string } };
};

const file = (label: string, text: string) =>
    ({ kind: "file", label, data: { text } }) as const;

export const PROJECT: TreeJson<ExplorerTypes> = {
    version: 1,
    rootItemIds: ["src", "docs", "package", "readme"],
    items: {
        src: {
            kind: "folder",
            label: "src",
            childItemIds: ["components", "app", "main"],
        },
        components: {
            kind: "folder",
            label: "components",
            childItemIds: ["header", "footer"],
        },
        header: file(
            "header.tsx",
            "export function Header() {\n    return <header>Acme</header>;\n}\n",
        ),
        footer: file(
            "footer.tsx",
            "export function Footer() {\n    return <footer>© Acme</footer>;\n}\n",
        ),
        app: file(
            "app.tsx",
            "export function App() {\n    return (\n        <>\n            <Header />\n            <Footer />\n        </>\n    );\n}\n",
        ),
        main: file("main.tsx", "createRoot(document.body).render(<App />);\n"),
        docs: { kind: "folder", label: "docs", childItemIds: ["guide"] },
        guide: file(
            "guide.md",
            "# Guide\n\nRun the app with pnpm dev, then open the address it prints.\n",
        ),
        package: file(
            "package.json",
            '{\n    "name": "acme-web",\n    "private": true\n}\n',
        ),
        readme: file(
            "README.md",
            "# Acme web\n\nThe storefront. See docs/guide.md to get started.\n",
        ),
    },
    expandedItemIds: ["src"],
};

/** The files by id, for the tabs. */
export const FILES: Record<string, { label: string; text: string }> =
    Object.fromEntries(
        Object.entries(PROJECT.items).flatMap(([id, item]) =>
            item.kind === "file"
                ? [[id, { label: item.label, text: item.data.text }]]
                : [],
        ),
    );

/** The tab open when the explorer starts. */
export const FIRST_FILE = "app";
