import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
    type BlockItem,
    blockComponentName,
    blockProblems,
    exportedNames,
} from "../scripts/blocks";

// Blocks (docs/architecture.md §5, "Blocks"): compositions installed to
// components/blocks/<name>/, shared on every base, importing the registry's
// own components and never a base library (scripts/blocks.ts). Vue's and
// Angular's blocks (registry/frameworks/<framework>/blocks/, its manifest)
// are held to the same rules in their own terms.

const ROOT = path.resolve(import.meta.dirname, "..");
const REGISTRY = path.join(ROOT, "registry");
/** The frameworks besides React whose blocks the guard reads. */
const FRAMEWORKS = ["vue", "angular"] as const;
type OtherFramework = (typeof FRAMEWORKS)[number];

type ManifestItem = BlockItem & { registryDependencies?: string[] };

async function manifestItems(file: string): Promise<ManifestItem[]> {
    return (
        JSON.parse(await readFile(path.join(ROOT, file), "utf-8")) as {
            items: ManifestItem[];
        }
    ).items;
}

/**
 * A framework's block files by their logical path under registry/
 * (`blocks/x/x.vue`): every file of its blocks folder, and each shared file
 * one of its block items ships (a framework-free `data.ts`).
 */
async function frameworkBlockFiles(
    framework: OtherFramework,
    items: ManifestItem[],
): Promise<Map<string, string>> {
    const files = new Map<string, string>();
    const dir = path.join(REGISTRY, "frameworks", framework, "blocks");
    for (const file of await readdir(dir, { recursive: true }).catch(
        () => [] as string[],
    )) {
        if (!/\.(?:vue|ts)$/.test(file)) continue;
        files.set(
            `blocks/${file.split(path.sep).join("/")}`,
            await readFile(path.join(dir, file), "utf-8"),
        );
    }
    for (const item of items) {
        if (item.type !== "registry:block") continue;
        for (const file of item.files ?? []) {
            const relative = file.path.replace(/^registry\//, "");
            if (!files.has(relative))
                files.set(
                    relative,
                    await readFile(path.join(REGISTRY, relative), "utf-8"),
                );
        }
    }
    return files;
}

async function registryFiles(): Promise<Map<string, string>> {
    const files = new Map<string, string>();
    for (const file of await readdir(REGISTRY, { recursive: true })) {
        if (!/\.tsx?$/.test(file)) continue;
        files.set(
            file.split(path.sep).join("/"),
            await readFile(path.join(REGISTRY, file), "utf-8"),
        );
    }
    return files;
}

describe("the registry's blocks", () => {
    it("follow the block rules", async () => {
        const { items } = JSON.parse(
            await readFile(path.join(ROOT, "registry.json"), "utf-8"),
        ) as { items: BlockItem[] };
        expect(
            items.filter((item) => item.type === "registry:block").length,
        ).toBeGreaterThan(0);
        expect(blockProblems({ items, files: await registryFiles() })).toEqual(
            [],
        );
    });

    // B5: a palette class is a registry item of its own (`palette-blue`), and
    // an install that misses it renders the class as nothing. Every palette a
    // block's code writes is a registry dependency of the block, directly or
    // through what it depends on (a shell that brings `palette-raised`).
    it("depend on every palette their code writes", async () => {
        const { items } = JSON.parse(
            await readFile(path.join(ROOT, "registry.json"), "utf-8"),
        ) as {
            items: (BlockItem & { registryDependencies?: string[] })[];
        };
        const byName = new Map(items.map((item) => [item.name, item]));
        const reach = (name: string, seen = new Set<string>()) => {
            if (seen.has(name)) return seen;
            seen.add(name);
            for (const dep of byName.get(name)?.registryDependencies ?? [])
                reach(dep.replace(/^@fragiola\//, ""), seen);
            return seen;
        };
        const missing: string[] = [];
        for (const item of items.filter((i) => i.type === "registry:block")) {
            const reached = reach(item.name);
            for (const file of item.files ?? []) {
                const code = (
                    await readFile(path.join(ROOT, file.path), "utf-8")
                )
                    .replace(/\/\*[\s\S]*?\*\//g, "")
                    .replace(/\/\/.*$/gm, "");
                for (const [palette] of code.matchAll(
                    /(?<![\w-])palette-[a-z]+(?:-[a-z]+)*(?![\w-])/g,
                )) {
                    if (byName.has(palette) && !reached.has(palette))
                        missing.push(`${item.name}: ${palette}`);
                }
            }
        }
        expect([...new Set(missing)]).toEqual([]);
    });

    it("has an item for every block folder", async () => {
        const { items } = JSON.parse(
            await readFile(path.join(ROOT, "registry.json"), "utf-8"),
        ) as { items: BlockItem[] };
        const folders = (
            await readdir(path.join(REGISTRY, "blocks"), {
                withFileTypes: true,
            })
        )
            .filter((entry) => entry.isDirectory())
            .map((entry) => entry.name)
            .sort();
        expect(folders).toEqual(
            items
                .filter((item) => item.type === "registry:block")
                .map((item) => item.name)
                .sort(),
        );
    });
});

for (const framework of FRAMEWORKS)
    describe(`${framework}'s blocks`, () => {
        it("follow the block rules", async () => {
            const items = await manifestItems(
                `registry/frameworks/${framework}/registry.json`,
            );
            expect(
                blockProblems({
                    items,
                    files: await frameworkBlockFiles(framework, items),
                    framework,
                }),
            ).toEqual([]);
        });

        it("depend on every palette their code writes", async () => {
            // A palette class is an item of React's manifest; a framework's blocks reach
            // it through their own registryDependencies.
            const react = new Set(
                (await manifestItems("registry.json")).map((item) => item.name),
            );
            const items = await manifestItems(
                `registry/frameworks/${framework}/registry.json`,
            );
            const byName = new Map(items.map((item) => [item.name, item]));
            const files = await frameworkBlockFiles(framework, items);
            const reach = (name: string, seen = new Set<string>()) => {
                if (seen.has(name)) return seen;
                seen.add(name);
                for (const dep of byName.get(name)?.registryDependencies ?? [])
                    reach(dep.replace(/^@fragiola\//, ""), seen);
                return seen;
            };
            const missing: string[] = [];
            for (const item of items.filter(
                (i) => i.type === "registry:block",
            )) {
                const reached = reach(item.name);
                for (const file of item.files ?? []) {
                    const code = (
                        files.get(file.path.replace(/^registry\//, "")) ?? ""
                    )
                        .replace(/<!--[\s\S]*?-->/g, "")
                        .replace(/\/\*[\s\S]*?\*\//g, "")
                        .replace(/^\s*\/\/.*$/gm, "");
                    for (const [palette] of code.matchAll(
                        /(?<![\w-])palette-[a-z]+(?:-[a-z]+)*(?![\w-])/g,
                    )) {
                        if (react.has(palette) && !reached.has(palette))
                            missing.push(`${item.name}: ${palette}`);
                    }
                }
            }
            expect([...new Set(missing)]).toEqual([]);
        });

        it("has an item for every block folder", async () => {
            const items = await manifestItems(
                `registry/frameworks/${framework}/registry.json`,
            );
            const folders = (
                await readdir(
                    path.join(REGISTRY, "frameworks", framework, "blocks"),
                    {
                        withFileTypes: true,
                    },
                ).catch(() => [])
            )
                .filter((entry) => entry.isDirectory())
                .map((entry) => entry.name)
                .sort();
            expect(folders).toEqual(
                items
                    .filter((item) => item.type === "registry:block")
                    .map((item) => item.name)
                    .sort(),
            );
        });
    });

// A block composes what the registry answers (docs/architecture.md §5, B1):
// a frame is `foundation.panel()`, a text size is a step of the type scale,
// an icon beside text is sized by the text (`size-icon*`), never by the
// spacing scale. What is refused here is the spelling, in code only.
describe("the blocks' classes", () => {
    // React's block files, Vue's (`vue/blocks/…`) and Angular's.
    const code = async () => {
        const files = await registryFiles();
        const others: (readonly [string, string])[] = [];
        for (const framework of FRAMEWORKS) {
            const own = await frameworkBlockFiles(
                framework,
                await manifestItems(
                    `registry/frameworks/${framework}/registry.json`,
                ),
            );
            for (const [file, source] of own)
                others.push([`${framework}/${file}`, source] as const);
        }
        return [
            ...[...files].filter(([file]) => file.startsWith("blocks/")),
            ...others,
        ].map(
            ([file, source]) =>
                [
                    file,
                    source
                        .replace(/<!--[\s\S]*?-->/g, "")
                        .replace(/\/\*[\s\S]*?\*\//g, "")
                        .replace(/^\s*\/\/.*$/gm, ""),
                ] as const,
        );
    };

    it("never spell the panel frame", async () => {
        const found: string[] = [];
        for (const [file, source] of await code()) {
            if (/rounded-lg border border-palette-line/.test(source))
                found.push(file);
        }
        expect(found).toEqual([]);
    });

    it("never size text off the type scale", async () => {
        const found: string[] = [];
        for (const [file, source] of await code()) {
            for (const [size] of source.matchAll(
                /(?<![\w-])text-\[[\d.]+(?:px|rem|em)\]/g,
            ))
                found.push(`${file}: ${size}`);
        }
        expect(found).toEqual([]);
    });

    it("size an icon beside text by the text", async () => {
        // A lucide icon at a text size (up to `size-6`) follows the text
        // axis through `size-icon*`. A larger one is an illustration, on
        // the spacing scale.
        const found: string[] = [];
        for (const [file, source] of await code()) {
            const lucide = new Set(
                [
                    ...source.matchAll(
                        /import \{([^}]+)\} from "(?:lucide-react|@lucide\/vue|@lucide\/angular)"/g,
                    ),
                ].flatMap(([, names = ""]) =>
                    names
                        .split(",")
                        .map((name) =>
                            name
                                .trim()
                                .split(/\s+as\s+/)
                                .pop(),
                        )
                        .filter(Boolean),
                ),
            );
            // Angular's icon is a directive on an <svg> (`<svg lucideX>`,
            // imported as `LucideX`).
            for (const [tag, element = ""] of source.matchAll(
                /<(\w+)\b[^>]*>/g,
            )) {
                const attribute =
                    element === "svg"
                        ? /\slucide([A-Z]\w*)/.exec(tag)?.[1]
                        : undefined;
                const name = attribute ? `Lucide${attribute}` : element;
                if (!lucide.has(name)) continue;
                for (const [size, steps = ""] of tag.matchAll(
                    /(?<![\w-])size-(\d+(?:\.\d+)?)(?![\w-])/g,
                )) {
                    if (Number(steps) <= 6)
                        found.push(`${file}: <${name}> ${size}`);
                }
            }
        }
        expect(found).toEqual([]);
    });
});

describe("the blocks guard", () => {
    const entry = `import { Card } from "#/ui/card";\nimport { Form } from "#/blocks/login-01/components/form";\nexport function Login01() { return <Card.Root><Form /></Card.Root>; }\n`;
    const form = `import { Input } from "#/atoms/fields";\nexport function Form() { return <Input />; }\n`;
    const login: BlockItem = {
        name: "login-01",
        type: "registry:block",
        files: [
            {
                path: "registry/blocks/login-01/login-01.tsx",
                type: "registry:component",
                target: "@components/blocks/login-01/login-01.tsx",
            },
            {
                path: "registry/blocks/login-01/components/form.tsx",
                type: "registry:component",
                target: "@components/blocks/login-01/components/form.tsx",
            },
            {
                path: "registry/blocks/login-01/data.ts",
                type: "registry:lib",
                target: "@components/blocks/login-01/data.ts",
            },
        ],
    };
    const run = (
        planted: [string, string][] = [],
        items: BlockItem[] = [login],
        primitivesBacked: { file: string }[] = [],
    ) =>
        blockProblems({
            items,
            files: new Map([
                ["blocks/login-01/login-01.tsx", entry],
                ["blocks/login-01/components/form.tsx", form],
                ["blocks/login-01/data.ts", "export const EMAIL = '';"],
                ...planted,
            ]),
            primitivesBacked,
        });

    it("passes a block that composes the registry", () => {
        expect(run()).toEqual([]);
    });

    it("names the component after the item", () => {
        expect(blockComponentName("authentication-01")).toBe(
            "Authentication01",
        );
        expect(blockComponentName("application-shell-04")).toBe(
            "ApplicationShell04",
        );
    });

    it("reads every export", () => {
        expect(
            exportedNames(
                "export function A() {}\nexport const B = 1;\nexport type C = {};\nexport { D, E as F };\nexport default A;",
            ),
        ).toEqual(["A", "B", "C", "default", "D", "F"]);
        expect(exportedNames('export * from "./x";')).toEqual(["*"]);
    });

    it("fails on a block file that imports a base library", () => {
        expect(
            run([
                [
                    "blocks/login-01/components/form.tsx",
                    `import { Field } from "@base-ui/react/field";\n${form}`,
                ],
            ]),
        ).toEqual([
            "registry/blocks/login-01/components/form.tsx imports @base-ui/react: a block composes the registry's components (#/…), never a base library",
        ]);
    });

    it("fails on a block file that imports Fragiola Primitives", () => {
        expect(
            run([
                [
                    "blocks/login-01/login-01.tsx",
                    `import { PasswordInput } from "@fragiola/primitives-react/password-input";\n${entry}`,
                ],
            ]),
        ).toEqual([
            "registry/blocks/login-01/login-01.tsx imports @fragiola/primitives-react: a block composes the registry's components (#/…), never a base library",
        ]);
    });

    it("fails on a base's copy of a block file, and a listed one", () => {
        expect(
            run(
                [["bases/base/blocks/login-01/login-01.tsx", entry]],
                [login],
                [{ file: "registry/blocks/login-01/data.ts" }],
            ),
        ).toEqual([
            "registry/blocks/login-01/data.ts is on the primitives-backed list: a block composes registry items instead",
            "registry/bases/base/blocks/login-01/login-01.tsx: a block is shared, never a base's copy",
        ]);
    });

    it("fails on a file in a block's folder that no item ships", () => {
        expect(run([["blocks/login-01/components/extra.tsx", form]])).toEqual([
            "registry/blocks/login-01/components/extra.tsx is in a block's folder but no block item ships it",
        ]);
    });

    it("fails on a relative import", () => {
        expect(
            run([
                [
                    "blocks/login-01/login-01.tsx",
                    entry.replace(
                        "#/blocks/login-01/components/form",
                        "./components/form",
                    ),
                ],
            ]),
        ).toEqual([
            'registry/blocks/login-01/login-01.tsx imports "./components/form": a block imports its files through #/blocks/<name>/…',
        ]);
    });

    it("fails on an entry with another export, or another name", () => {
        expect(
            run([
                [
                    "blocks/login-01/login-01.tsx",
                    `${entry}export const EMAIL = "";\n`,
                ],
            ]),
        ).toEqual([
            "registry/blocks/login-01/login-01.tsx exports Login01, EMAIL: a block exports one component, Login01",
        ]);
        expect(
            run([
                [
                    "blocks/login-01/login-01.tsx",
                    entry.replace("Login01", "LoginForm"),
                ],
            ]),
        ).toEqual([
            "registry/blocks/login-01/login-01.tsx exports LoginForm: a block exports one component, Login01",
        ]);
    });

    it("holds a Vue block to the rules in Vue's terms", () => {
        const vueEntry = `<script setup lang="ts">\nimport { Card } from "#/ui/card";\nimport Form from "#/blocks/login-01/components/form.vue";\nconst props = defineProps<{ class?: string }>();\n</script>\n<template><Card.Root :class="props.class"><Form /></Card.Root></template>\n`;
        const vue: BlockItem = {
            name: "login-01",
            type: "registry:block",
            files: [
                {
                    path: "registry/blocks/login-01/login-01.vue",
                    type: "registry:component",
                    target: "components/blocks/login-01/login-01.vue",
                },
                {
                    path: "registry/blocks/login-01/components/form.vue",
                    type: "registry:component",
                    target: "components/blocks/login-01/components/form.vue",
                },
                {
                    path: "registry/blocks/login-01/data.ts",
                    type: "registry:lib",
                    target: "components/blocks/login-01/data.ts",
                },
            ],
        };
        const check = (planted: [string, string][] = []) =>
            blockProblems({
                items: [vue],
                files: new Map([
                    ["blocks/login-01/login-01.vue", vueEntry],
                    [
                        "blocks/login-01/components/form.vue",
                        "<template><input /></template>",
                    ],
                    ["blocks/login-01/data.ts", "export const EMAIL = '';"],
                    ...planted,
                ]),
                primitivesBacked: [],
                framework: "vue",
            });
        expect(check()).toEqual([]);
        expect(
            check([
                [
                    "blocks/login-01/login-01.vue",
                    vueEntry.replace(
                        "<script setup",
                        `<script lang="ts">\nexport const EMAIL = "";\n</script>\n<script setup`,
                    ),
                ],
                [
                    "blocks/login-01/components/form.vue",
                    `<script setup lang="ts">\nimport { Input } from "@fragiola/primitives-vue/input";\n</script>`,
                ],
            ]),
        ).toEqual([
            "registry/blocks/login-01/login-01.vue exports a name: a Vue block is its SFC, the file's one default export",
            "registry/blocks/login-01/components/form.vue imports @fragiola/primitives-vue: a block composes the registry's components (#/…), never a base library",
        ]);
    });

    it("fails on a block item of another type, file type, place or target", () => {
        const [first, second, third] = login.files ?? [];
        if (!first || !second || !third) throw new Error("fixture");
        expect(
            run(
                [],
                [
                    { ...login, type: "registry:ui" },
                    {
                        name: "signup-01",
                        type: "registry:block",
                        files: [
                            {
                                ...second,
                                type: "registry:ui",
                                target: "@ui/form.tsx",
                            },
                            { ...third, path: "registry/ui/data.ts" },
                        ],
                    },
                ],
            ),
        ).toEqual([
            "login-01 ships registry/blocks/login-01/login-01.tsx but is a registry:ui, not a registry:block",
            "login-01 ships registry/blocks/login-01/components/form.tsx but is a registry:ui, not a registry:block",
            "login-01 ships registry/blocks/login-01/data.ts but is a registry:ui, not a registry:block",
            "signup-01: its first file is not registry/blocks/signup-01/signup-01.tsx",
            "signup-01 ships registry/blocks/login-01/components/form.tsx, outside registry/blocks/signup-01/",
            "signup-01 ships registry/ui/data.ts, outside registry/blocks/signup-01/",
            "registry/blocks/login-01/login-01.tsx is in a block's folder but no block item ships it",
            "registry/blocks/login-01/data.ts is in a block's folder but no block item ships it",
        ]);
        expect(
            run(
                [],
                [
                    {
                        ...login,
                        files: [
                            first,
                            { ...second, type: "registry:ui" },
                            {
                                ...third,
                                target: "@lib/data.ts",
                            },
                        ],
                    },
                ],
            ),
        ).toEqual([
            "login-01: registry/blocks/login-01/components/form.tsx is a registry:ui, not a registry:component",
            "login-01: registry/blocks/login-01/data.ts targets @lib/data.ts, not @components/blocks/login-01/data.ts",
        ]);
    });
});
