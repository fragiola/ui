import { existsSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { BASES, DEFAULT_BASE, resolveBaseFile } from "../bases";
import {
    DEFAULT_FRAMEWORK,
    FRAMEWORKS,
    FRAMEWORKS_DIR,
    frameworkManifest,
    IDIOMS,
    OTHER_FRAMEWORKS,
    resolveFrameworkFile,
} from "../frameworks";
import { PENDING } from "../frameworks-pending";
import {
    angularSelectorProblems,
    code,
    coverageProblems,
    type Factories,
    factoriesOf,
    frameworkImportProblems,
    type ItemFile,
    itemParityProblems,
} from "../scripts/frameworks-parity";

// The frameworks (frameworks.ts, docs/architecture.md §5 "Frameworks"):
// every item of registry.json is ported to each framework or on its pending
// list; a ported item keeps React's name, type and registryDependencies, its
// public names (in the framework's idiom), its `data-slot` names and the
// family members it composes. A framework's file imports no other
// framework's package, and a shared file it ships holds no framework.

const ROOT = path.resolve(import.meta.dirname, "..");

type Item = {
    name: string;
    type: string;
    registryDependencies?: string[];
    files?: { path: string; type: string; target?: string }[];
};

async function manifest(file: string): Promise<Item[]> {
    return (
        JSON.parse(await readFile(path.join(ROOT, file), "utf-8")) as {
            items: Item[];
        }
    ).items;
}

async function walk(dir: string): Promise<string[]> {
    if (!existsSync(dir)) return [];
    const files: string[] = [];
    for (const entry of await readdir(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) files.push(...(await walk(full)));
        else files.push(full);
    }
    return files;
}

async function read(file: string): Promise<string> {
    return readFile(file, "utf-8");
}

const items = await manifest("registry.json");
const byName = new Map(items.map((item) => [item.name, item]));
const ported = new Map<string, Item[]>();
for (const framework of OTHER_FRAMEWORKS) {
    ported.set(framework.name, await manifest(frameworkManifest(framework)));
}

/** The family names: what families/*.ts export. */
async function familyNames(): Promise<Set<string>> {
    const names = new Set<string>();
    const dir = path.join(ROOT, "registry/families");
    for (const file of await readdir(dir)) {
        if (!file.endsWith(".ts")) continue;
        for (const [, name] of (await read(path.join(dir, file))).matchAll(
            /^export const (\w+) = \{/gm,
        )) {
            if (name) names.add(name);
        }
    }
    return names;
}

describe("frameworks", () => {
    it("declares exactly one default framework, with unique names, none named like a base", () => {
        expect(FRAMEWORKS.filter((f) => f.default)).toEqual([
            DEFAULT_FRAMEWORK,
        ]);
        expect(new Set(FRAMEWORKS.map((f) => f.name)).size).toBe(
            FRAMEWORKS.length,
        );
        for (const base of BASES) {
            expect(FRAMEWORKS.map((f) => f.name)).not.toContain(base.name);
        }
    });

    it("has a folder and a manifest for every other framework, and none for an undeclared one", async () => {
        const folders = (
            await readdir(path.join(ROOT, FRAMEWORKS_DIR), {
                withFileTypes: true,
            })
        )
            .filter((entry) => entry.isDirectory())
            .map((entry) => entry.name)
            .sort();
        expect(folders).toEqual(OTHER_FRAMEWORKS.map((f) => f.name).sort());
        for (const framework of OTHER_FRAMEWORKS) {
            expect(
                existsSync(path.join(ROOT, frameworkManifest(framework))),
            ).toBe(true);
        }
        expect(Object.keys(PENDING).sort()).toEqual(
            OTHER_FRAMEWORKS.map((f) => f.name).sort(),
        );
    });

    it("has every item ported or pending, never both", () => {
        const problems = OTHER_FRAMEWORKS.flatMap((framework) =>
            coverageProblems({
                framework: framework.name,
                items: items.map((item) => item.name),
                ported: (ported.get(framework.name) ?? []).map((i) => i.name),
                pending: PENDING[framework.name] ?? [],
            }),
        );
        expect(problems).toEqual([]);
    });

    it("has ported the whole catalog to Vue: its pending list is empty", () => {
        // Epics E4 (#270) and E6 (#277) ported every item, the special
        // components and the blocks included; a new React item is ported
        // to Vue in the same change.
        expect(PENDING.vue).toEqual([]);
    });

    it("keeps on Angular's pending list only what waits on a Fragiola Primitives release", () => {
        // Epics E5 (#274) and E7 (#280) ported the rest of the catalog to
        // Angular, the special components and the blocks included. The date
        // pickers and Color Picker Popover wait on @fragiola/primitives-angular
        // with fragiola/primitives#157 (trigger ids), and the blocks that compose
        // a date picker wait with them; strict parity follows that release.
        const blocked = [
            "date-picker",
            "date-picker-input",
            "date-range-picker",
            "date-range-picker-input",
            "month-picker",
            "month-range-picker",
            "year-picker",
            "year-range-picker",
            "color-picker-popover",
        ];
        const dependsOnBlocked = (
            name: string,
            seen = new Set<string>(),
        ): boolean =>
            (byName.get(name)?.registryDependencies ?? []).some((dep) => {
                const local = dep.replace(/^@fragiola\//, "");
                if (seen.has(local)) return false;
                seen.add(local);
                return blocked.includes(local) || dependsOnBlocked(local, seen);
            });
        const expected = items
            .map((item) => item.name)
            .filter((name) => blocked.includes(name) || dependsOnBlocked(name));
        expect([...(PENDING.angular ?? [])]).toEqual(expected);
    });

    it("keeps a ported item's type and registryDependencies, and ports what it depends on", () => {
        const problems: string[] = [];
        for (const framework of OTHER_FRAMEWORKS) {
            const own = ported.get(framework.name) ?? [];
            const names = new Set(own.map((item) => item.name));
            for (const item of own) {
                const react = byName.get(item.name);
                if (!react) continue;
                if (item.type !== react.type)
                    problems.push(
                        `${framework.name}/${item.name}: type ${item.type}, React's is ${react.type}`,
                    );
                const deps = [...(item.registryDependencies ?? [])].sort();
                const reactDeps = [
                    ...(react.registryDependencies ?? []),
                ].sort();
                if (deps.join() !== reactDeps.join())
                    problems.push(
                        `${framework.name}/${item.name}: registryDependencies ${deps.join(", ")}; React's are ${reactDeps.join(", ")}`,
                    );
                for (const dep of deps) {
                    const local = dep.replace(/^@fragiola\//, "");
                    if (dep.startsWith("@fragiola/") && !names.has(local))
                        problems.push(
                            `${framework.name}/${item.name} depends on ${dep}, which ${framework.name} has not ported`,
                        );
                }
            }
        }
        expect(problems).toEqual([]);
    });

    it("lists every file of a framework's tree in one of its items", async () => {
        const problems: string[] = [];
        for (const framework of OTHER_FRAMEWORKS) {
            const dir = path.join(ROOT, FRAMEWORKS_DIR, framework.name);
            const listed = new Set(
                (ported.get(framework.name) ?? []).flatMap((item) =>
                    (item.files ?? []).map((file) =>
                        resolveFrameworkFile(ROOT, framework, file.path),
                    ),
                ),
            );
            for (const file of await walk(dir)) {
                if (path.basename(file) === "registry.json") continue;
                if (!listed.has(file))
                    problems.push(`${path.relative(ROOT, file)} is in no item`);
            }
        }
        expect(problems).toEqual([]);
    });

    it("imports no other framework's package, and ships no shared file that holds a framework", async () => {
        const own = new Map<string, Map<string, string>>();
        const shared = new Map<string, string>();
        for (const framework of OTHER_FRAMEWORKS) {
            const dir = path.join(ROOT, FRAMEWORKS_DIR, framework.name);
            const files = new Map<string, string>();
            for (const file of await walk(dir)) {
                if (path.basename(file) === "registry.json") continue;
                files.set(path.relative(dir, file), await read(file));
            }
            own.set(framework.name, files);
            for (const item of ported.get(framework.name) ?? []) {
                for (const file of item.files ?? []) {
                    const resolved = resolveFrameworkFile(
                        ROOT,
                        framework,
                        file.path,
                    );
                    if (resolved === path.join(ROOT, file.path))
                        shared.set(file.path, await read(resolved));
                }
            }
        }
        expect(
            frameworkImportProblems({ frameworks: FRAMEWORKS, own, shared }),
        ).toEqual([]);
    });

    it("keeps every ported item in parity with React: names, data-slot names, family members", async () => {
        const families = await familyNames();
        // React's parts factories (`createMenuParts`): a namespace that
        // spreads one (`{ ...parts, Root }`) has its members too.
        const factories: Factories = new Map();
        for (const item of items) {
            for (const file of item.files ?? []) {
                if (!/\/parts\.tsx$/.test(file.path)) continue;
                const source = await read(
                    resolveBaseFile(ROOT, DEFAULT_BASE, file.path),
                );
                for (const [fn, members] of factoriesOf(source, file.path))
                    factories.set(fn, members);
            }
        }
        const problems: string[] = [];
        for (const framework of OTHER_FRAMEWORKS) {
            for (const item of ported.get(framework.name) ?? []) {
                const react = byName.get(item.name);
                if (!react) continue;
                // A shared file is the same file in both: what it exports
                // is React's names as they are (an object of class strings
                // is no namespace of parts). Only each framework's own
                // files are compared.
                const shared = new Set(
                    (item.files ?? [])
                        .filter(
                            (file) =>
                                resolveFrameworkFile(
                                    ROOT,
                                    framework,
                                    file.path,
                                ) === path.join(ROOT, file.path),
                        )
                        .map((file) => file.path),
                );
                const reactFiles: ItemFile[] = await Promise.all(
                    (react.files ?? [])
                        .filter((file) => !shared.has(file.path))
                        .map(async (file) => ({
                            path: file.path,
                            source: await read(
                                resolveBaseFile(ROOT, DEFAULT_BASE, file.path),
                            ),
                        })),
                );
                const otherFiles: ItemFile[] = await Promise.all(
                    (item.files ?? [])
                        .filter((file) => !shared.has(file.path))
                        .map(async (file) => ({
                            path: file.path,
                            source: await read(
                                resolveFrameworkFile(
                                    ROOT,
                                    framework,
                                    file.path,
                                ),
                            ),
                        })),
                );
                const idiom = IDIOMS.filter(
                    (entry) =>
                        entry.framework === framework.name &&
                        entry.item === item.name,
                );
                problems.push(
                    ...itemParityProblems({
                        framework: framework.name,
                        item: item.name,
                        react: reactFiles,
                        other: otherFiles,
                        families,
                        omits: idiom.flatMap((entry) => entry.omits ?? []),
                        adds: idiom.flatMap((entry) => entry.adds ?? []),
                        factories,
                    }),
                );
                if (framework.name === "angular") {
                    for (const file of otherFiles)
                        problems.push(...angularSelectorProblems(file));
                }
            }
        }
        expect(problems).toEqual([]);
    });

    it("declares an idiom only for a ported item, with its reason", () => {
        for (const idiom of IDIOMS) {
            const own = ported.get(idiom.framework) ?? [];
            expect(
                own.some((item) => item.name === idiom.item),
                `${idiom.framework}/${idiom.item}`,
            ).toBe(true);
            expect(idiom.reason.length).toBeGreaterThan(20);
            expect(
                [...(idiom.omits ?? []), ...(idiom.adds ?? [])].length,
            ).toBeGreaterThan(0);
        }
    });
});

describe("the framework parity check", () => {
    const families = new Set(["foundation", "field"]);
    const react: ItemFile[] = [
        {
            path: "registry/ui/card.tsx",
            source: `
                import { foundation } from "#/families/foundation";
                function CardRoot(props) {
                    return <div data-slot="card" className={foundation.raised()} {...props} />;
                }
                function CardTitle(props) {
                    return <h3 data-slot="card-title" {...props} />;
                }
                export const Card = { Root: CardRoot, Title: CardTitle };
                export function useCard() {}
            `,
        },
    ];
    const vue = (slots: string[], member: string): ItemFile[] => [
        {
            path: "registry/ui/card/card-root.vue",
            source: `<script setup lang="ts">
import { foundation } from "#/families/foundation";
</script>
<template><div data-slot="${slots[0]}" :class="foundation.${member}()"><slot /></div></template>`,
        },
        {
            path: "registry/ui/card/card-title.vue",
            source: `<template><h3 data-slot="${slots[1]}"><slot /></h3></template>`,
        },
        {
            path: "registry/ui/card/index.ts",
            source: `import CardRoot from "./card-root.vue";
import CardTitle from "./card-title.vue";
export const Card = { Root: CardRoot, Title: CardTitle };
export function useCard() {}`,
        },
    ];
    const angular = (selector = "[fuiCardRoot]"): ItemFile[] => [
        {
            path: "registry/ui/card/card-root.directive.ts",
            source: `import { Directive } from "@angular/core";
import { foundation } from "#/families/foundation";
@Directive({
    selector: "${selector}",
    host: { "data-slot": "card", "[class]": "classes()" },
})
export class CardRoot {
    protected readonly classes = () => foundation.raised();
}`,
        },
        {
            path: "registry/ui/card/card-title.directive.ts",
            source: `import { Directive } from "@angular/core";
@Directive({ selector: "[fuiCardTitle]", host: { "data-slot": "card-title" } })
export class CardTitle {}`,
        },
        {
            path: "registry/ui/card/index.ts",
            source: `import { CardRoot } from "./card-root.directive";
import { CardTitle } from "./card-title.directive";
export { CardRoot, CardTitle };
export const CARD = [CardRoot, CardTitle] as const;
export function injectCard() {}`,
        },
    ];
    const check = (framework: string, other: ItemFile[], omits?: string[]) =>
        itemParityProblems({
            framework,
            item: "card",
            react,
            other,
            families,
            omits,
        });

    it("passes a Vue and an Angular port in parity", () => {
        expect(check("vue", vue(["card", "card-title"], "raised"))).toEqual([]);
        expect(check("angular", angular())).toEqual([]);
        expect(angular().flatMap(angularSelectorProblems)).toEqual([]);
    });

    it("fails on a missing data-slot", () => {
        expect(check("vue", vue(["card", "card-heading"], "raised"))).toEqual([
            'vue/card: data-slot "card-title" is missing (React has it)',
            'vue/card: data-slot "card-heading" is not in React',
        ]);
    });

    it("fails on a different family member", () => {
        expect(check("vue", vue(["card", "card-title"], "panel"))).toEqual([
            'vue/card: family member "foundation.raised" is missing (React has it)',
            'vue/card: family member "foundation.panel" is not in React',
        ]);
    });

    it("fails on a missing namespace member, and takes an idiom's omission", () => {
        const missing = angular().map((file) =>
            file.path.endsWith("index.ts")
                ? {
                      ...file,
                      source: file.source.replace(
                          "[CardRoot, CardTitle]",
                          "[CardRoot]",
                      ),
                  }
                : file,
        );
        expect(check("angular", missing)).toEqual([
            'angular/card: export "CARD[CardTitle]" is missing (React has it)',
        ]);
        expect(check("angular", missing, ["CARD[CardTitle]"])).toEqual([]);
    });

    it("reads a namespace built from a parts factory, spread or by member", () => {
        const factories = factoriesOf(
            `export function createMenuParts(P) {
                function Item() {}
                function Content() {}
                return { Item, Content, Sub: P.SubmenuRoot };
            }`,
        );
        expect([...factories]).toEqual([
            ["createMenuParts", ["Item", "Content", "Sub"]],
        ]);
        const react: ItemFile[] = [
            {
                path: "registry/ui/dropdown-menu.tsx",
                source: `
                    const parts = createMenuParts(Menu);
                    function DropdownMenuRoot() {}
                    export const DropdownMenu = { ...parts, Root: DropdownMenuRoot, Label: parts.Item };
                `,
            },
        ];
        const angular: ItemFile[] = [
            {
                path: "registry/ui/dropdown-menu.ts",
                source: `export class DropdownMenuItem {}
export class DropdownMenuContent {}
export class DropdownMenuSub {}
export class DropdownMenuRoot {}
export class DropdownMenuLabel {}
export const DROPDOWN_MENU = [DropdownMenuItem, DropdownMenuContent, DropdownMenuSub, DropdownMenuRoot, DropdownMenuLabel] as const;`,
            },
        ];
        expect(
            itemParityProblems({
                framework: "angular",
                item: "dropdown-menu",
                react,
                other: angular,
                families,
                factories,
            }),
        ).toEqual([]);
    });

    it("reads a nested template namespace as the parent's members", () => {
        const react: ItemFile[] = [
            {
                path: "registry/ui/rating.tsx",
                source: `function RatingRoot() {}
function RatingTemplateSimple() {}
export const Rating = { Root: RatingRoot, Template: { Simple: RatingTemplateSimple } };`,
            },
        ];
        const angular: ItemFile[] = [
            {
                path: "registry/ui/rating.ts",
                source: `export class RatingRoot {}
export class RatingTemplateSimple {}
export const RATING = [RatingRoot, RatingTemplateSimple] as const;`,
            },
        ];
        expect(
            itemParityProblems({
                framework: "angular",
                item: "rating",
                react,
                other: angular,
                families,
            }),
        ).toEqual([]);
    });

    it("checks an exported part's selector only, not a component it renders", () => {
        expect(
            angularSelectorProblems({
                path: "registry/ui/menu.ts",
                source: `@Component({ selector: "fui-menu-frame", template: "" })
class MenuFrame {}
@Directive({ selector: "[fuiMenuItem]" })
export class MenuItem {}`,
            }),
        ).toEqual([]);
    });

    it("fails on an Angular selector that is not the class's", () => {
        expect(angular("[cardRoot]").flatMap(angularSelectorProblems)).toEqual([
            'registry/ui/card/card-root.directive.ts: CardRoot\'s selector is "[cardRoot]", not "[fuiCardRoot]"',
        ]);
    });

    it("fails on an item that is neither ported nor pending, or both", () => {
        expect(
            coverageProblems({
                framework: "vue",
                items: ["card", "kbd", "badge"],
                ported: ["card", "badge"],
                pending: ["badge", "chart"],
            }),
        ).toEqual([
            'vue: "kbd" is neither ported nor pending',
            'vue: "badge" is ported and still pending: remove it from frameworks-pending.ts',
            'vue: "chart" is not an item of registry.json',
        ]);
    });

    it("fails on a framework file importing another framework, and on a shared file that holds one", () => {
        expect(
            frameworkImportProblems({
                frameworks: FRAMEWORKS,
                own: new Map([
                    [
                        "vue",
                        new Map([
                            ["ui/kbd/kbd.vue", 'import { h } from "react";'],
                            ["ui/kbd/kbd.tsx", ""],
                        ]),
                    ],
                ]),
                shared: new Map([
                    [
                        "registry/families/x.ts",
                        'import { computed } from "vue";',
                    ],
                ]),
            }),
        ).toEqual([
            'registry/frameworks/vue/ui/kbd/kbd.vue imports "react", a React package',
            "registry/frameworks/vue/ui/kbd/kbd.tsx is not a Vue source (.vue, .ts)",
            'registry/families/x.ts is shared with every framework and imports "vue", a Vue package',
        ]);
    });

    it("reads past a line comment that quotes a block comment's opener", () => {
        expect(
            code(
                '// accepts "image/*" files\nfield.row();\n/* gone */ field.body();',
            ),
        ).toBe("\nfield.row();\n field.body();");
    });
});
