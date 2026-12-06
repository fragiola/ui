import { readFile } from "node:fs/promises";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
    blockFiles,
    blockOf,
    installedPath,
    langOf,
    type RegistryItem,
    SHOWN_ALIASES,
    shownSource,
} from "../scripts/block-files.ts";
import { EXAMPLES as examples } from "../src/meta/examples.ts";

// A block example shows its own file, then every file of the block and of
// the blocks it depends on, as installed (scripts/block-files.ts).

const shell: RegistryItem = {
    name: "shell-01",
    type: "registry:block",
    registryDependencies: ["@fragiola/card"],
    files: [
        { path: "registry/blocks/shell-01/shell-01.tsx" },
        { path: "registry/blocks/shell-01/data.ts" },
    ],
};
const dashboard: RegistryItem = {
    name: "dashboard-01",
    type: "registry:block",
    registryDependencies: ["@fragiola/card", "@fragiola/shell-01"],
    files: [
        { path: "registry/blocks/dashboard-01/dashboard-01.tsx" },
        { path: "registry/blocks/dashboard-01/components/stats.tsx" },
    ],
};
const card: RegistryItem = {
    name: "card",
    type: "registry:ui",
    files: [{ path: "registry/ui/card.tsx" }],
};

describe("blockOf", () => {
    it("reads the block an import names", () => {
        expect(blockOf("#/components/blocks/login-01/login-01")).toBe(
            "login-01",
        );
        expect(blockOf("#/blocks/login-01/components/form")).toBe("login-01");
    });

    it("ignores every other import", () => {
        expect(blockOf("#/components/ui/card")).toBeUndefined();
        expect(blockOf("./blocks/login-01/login-01")).toBeUndefined();
        expect(blockOf("lucide-react")).toBeUndefined();
    });
});

describe("blockFiles", () => {
    it("lists the block's files, then its block dependencies', as installed", () => {
        expect(
            blockFiles("dashboard-01", [card, shell, dashboard]).map(
                (file) => file.shown,
            ),
        ).toEqual([
            "components/blocks/dashboard-01/dashboard-01.tsx",
            "components/blocks/dashboard-01/components/stats.tsx",
            "components/blocks/shell-01/shell-01.tsx",
            "components/blocks/shell-01/data.ts",
        ]);
    });

    it("keeps the registry path to read", () => {
        expect(blockFiles("shell-01", [shell])[1]).toEqual({
            source: "registry/blocks/shell-01/data.ts",
            shown: "components/blocks/shell-01/data.ts",
        });
    });

    it("refuses an item that is not a block, or is missing", () => {
        expect(() => blockFiles("card", [card])).toThrow(
            '"card" is a registry:ui, not a block',
        );
        expect(() => blockFiles("x-01", [card])).toThrow(
            'block "x-01" is not in the registry',
        );
    });

    it("maps only block files, and names their language", () => {
        expect(installedPath("registry/blocks/x/data.ts")).toBe(
            "components/blocks/x/data.ts",
        );
        expect(() => installedPath("registry/ui/card.tsx")).toThrow();
        expect(langOf("components/blocks/x/data.ts")).toBe("ts");
        expect(langOf("components/blocks/x/x.tsx")).toBe("tsx");
    });
});

describe("shownSource", () => {
    it("writes a block's imports as the installed copy has them, #/ for @/", () => {
        expect(
            shownSource(
                `import { Card } from "#/ui/card";\nimport { cn } from "#/lib/cn";\nimport { Form } from "#/blocks/x-01/components/form";\nimport { Clickable } from "#/atoms/clickable";`,
            ),
        ).toBe(
            `import { Card } from "#/components/ui/card";\nimport { cn } from "#/lib/cn";\nimport { Form } from "#/components/blocks/x-01/components/form";\nimport { Clickable } from "#/components/atoms/clickable";`,
        );
    });

    it("maps every alias the registry build rewrites, to the same place", async () => {
        const build = await readFile(
            path.join(
                import.meta.dirname,
                "../../../packages/registry/scripts/build-registry.ts",
            ),
            "utf-8",
        );
        const rewritten = [
            ...build.matchAll(/\{ from: "(#\/[a-z]+\/)", to: "@\/([^"]*)" \}/g),
        ].map(([, from = "", to = ""]) => ({ from, to: `#/${to}` }));
        expect(rewritten.length).toBeGreaterThan(0);
        expect(
            [...SHOWN_ALIASES].sort((a, b) => a.from.localeCompare(b.from)),
        ).toEqual(rewritten.sort((a, b) => a.from.localeCompare(b.from)));
    });
});

describe("the block examples", () => {
    it("render one block each, of the blocks level, on the blocks docs", async () => {
        const blockExamples = examples.filter((e) => e.level === "blocks");
        expect(blockExamples.length).toBeGreaterThan(0);
        for (const example of blockExamples) {
            const source = await readFile(
                path.join(
                    import.meta.dirname,
                    "../../react/src/examples",
                    `${example.id}.tsx`,
                ),
                "utf-8",
            );
            expect(source, `${example.id} imports its block's entry`).toContain(
                `from "#/components/blocks/${example.id}/${example.id}"`,
            );
            expect(example.layout, example.id).toBe("fill");
            expect(example.height, example.id).toBeLessThanOrEqual(900);
            expect(example.docs, example.id).toMatch(/^\/docs\/blocks\//);
        }
    });
});
