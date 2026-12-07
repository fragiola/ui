import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { PENDING } from "../frameworks-pending";
import { dock } from "../registry/families/dock";
import { drag } from "../registry/families/drag";
import { file } from "../registry/families/file";
import { foundation } from "../registry/families/foundation";
import { graph } from "../registry/families/graph";
import { pivot } from "../registry/families/pivot";
import { query } from "../registry/families/query";
import { schedule } from "../registry/families/schedule";
import { sheet } from "../registry/families/sheet";
import { tile } from "../registry/families/tile";
import { timeline } from "../registry/families/timeline";
import { tree } from "../registry/families/tree";

// ─── Special guard ──────────────────────────────────────────────────────────
// The Special section is one system (architecture §5, "Special components",
// and §2). Two things keep it one:
//
// - every special item follows S1–S8, mechanically: one item named after
//   its library, the React adapter at the pinned range the registry builds
//   against, excluded from pnpm's release-age guard at that version, one
//   namespace export over the package's aliased namespace, one family with
//   zero variants, exactly one `Template.Simple`, a docs page that installs
//   it, an overview row, a sidebar entry and scenarios with a matrix;
// - every idea the families share — the drop box, the drop line, the
//   selection box, a held item, the item left behind, a floating copy, the
//   grip, a refused drop, a grid's header and cells, focus inside a grid,
//   the indentation, the panel frame — has one value. Where a family can
//   compose it, it does (a `foundation` member) and no other file spells it;
//   where a family reads it from its own package's state (a data variant
//   on an attribute only that package sets), the value is pinned here.
//
// Differences that remain are recorded with their reason in architecture
// §2 ("One design across Special").

const ROOT = path.resolve(import.meta.dirname, "..");
const REPO = path.resolve(ROOT, "../..");
const REGISTRY = path.join(ROOT, "registry");
const read = (file: string) => readFileSync(file, "utf-8");

type Special = {
    /** S1: the registry item */
    item: string;
    /** S3: its one export */
    namespace: string;
    /** S2: the library's React adapter */
    adapter: string;
    /** S4: its style family's file, under registry/families */
    family: string;
};

// Every special item, in the order they shipped (architecture §5).
const SPECIALS: Special[] = [
    {
        item: "dockable",
        namespace: "Dockable",
        adapter: "@fragiola/dockable-react",
        family: "dock.ts",
    },
    {
        item: "splitter",
        namespace: "Splitter",
        adapter: "@fragiola/splitter-react",
        family: "split.ts",
    },
    {
        item: "tree",
        namespace: "Tree",
        adapter: "@fragiola/tree-react",
        family: "tree.ts",
    },
    {
        item: "grid-layout",
        namespace: "GridLayout",
        adapter: "@fragiola/grid-layout-react",
        family: "tile.ts",
    },
    {
        item: "data-grid",
        namespace: "DataGrid",
        adapter: "@fragiola/data-grid-react",
        family: "sheet.ts",
    },
    {
        item: "dnd",
        namespace: "Dnd",
        adapter: "@fragiola/dnd-react",
        family: "drag.ts",
    },
    {
        item: "query-builder",
        namespace: "QueryBuilder",
        adapter: "@fragiola/query-builder-react",
        family: "query.ts",
    },
    {
        item: "pivot-table",
        namespace: "PivotTable",
        adapter: "@fragiola/pivot-table-react",
        family: "pivot.ts",
    },
    {
        item: "flow",
        namespace: "Flow",
        adapter: "@fragiola/flow-react",
        family: "graph.ts",
    },
    {
        item: "event-calendar",
        namespace: "EventCalendar",
        adapter: "@fragiola/calendar-react",
        family: "schedule.ts",
    },
    {
        item: "gantt",
        namespace: "Gantt",
        adapter: "@fragiola/gantt-react",
        family: "timeline.ts",
    },
];

type Item = {
    name: string;
    type: string;
    dependencies?: string[];
    files: { path: string }[];
};
const ITEMS: Item[] = JSON.parse(read(path.join(ROOT, "registry.json"))).items;
const RANGES: Record<string, string> = JSON.parse(
    read(path.join(ROOT, "package.json")),
).dependencies;
const WORKSPACE = read(path.join(REPO, "pnpm-workspace.yaml"));
const OVERVIEW = read(path.join(REPO, "site/docs/special/overview.mdx"));
const SIDEBAR = read(path.join(REPO, "site/docs/config.json"));
const SCENARIOS = readdirSync(
    path.join(REPO, "apps/playground/src/scenarios/special"),
);

// Comments explain the values and may name them; only code counts.
const code = (source: string) =>
    source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");

const classes = (member: () => string) => member().split(/\s+/).filter(Boolean);

// A class without its variants (`data-dragging:shadow-lg` → `shadow-lg`):
// a family reads its own package's state, so the value is what is shared.
const values = (member: () => string) =>
    new Set(classes(member).map((c) => c.split(":").pop() ?? c));

const has = (member: () => string, ...wanted: string[]) => {
    const own = values(member);
    return wanted.filter((value) => !own.has(value));
};

// The classes of a shared member that a family's member lacks: none when
// it composes it.
const composes = (member: () => string, shared: () => string) => {
    const own = new Set(classes(member));
    return classes(shared).filter((c) => !own.has(c));
};

describe("every special item follows S1–S8", () => {
    for (const special of SPECIALS) {
        describe(special.item, () => {
            const item = ITEMS.find((i) => i.name === special.item);
            const ui = path.join(REGISTRY, "ui", `${special.item}.tsx`);

            it("is one registry:ui item named after its library (S1)", () => {
                expect(item?.type).toBe("registry:ui");
                expect(item?.files.map((f) => f.path)).toContain(
                    `registry/ui/${special.item}.tsx`,
                );
            });

            it("depends on the React adapter only, at the pinned range (S2)", () => {
                const range = RANGES[special.adapter];
                expect(range, "packages/registry/package.json").toMatch(
                    /^\^0\.\d+\.\d+$/,
                );
                const ecosystem = (item?.dependencies ?? []).filter((d) =>
                    d.startsWith("@fragiola/"),
                );
                expect(ecosystem).toEqual([`${special.adapter}@${range}`]);
            });

            it("is excluded from the release-age guard at that version (S8)", () => {
                const version = RANGES[special.adapter]?.slice(1);
                expect(WORKSPACE).toContain(`'${special.adapter}@${version}'`);
            });

            it("exports one namespace over the package's aliased one (S3)", () => {
                const source = code(read(ui));
                expect(source.match(/^export\b.*$/gm)).toEqual([
                    `export const ${special.namespace} = {`,
                ]);
                const parts = path.join(REGISTRY, "ui", special.item);
                const aliased = readdirSync(parts, { recursive: true })
                    .map(String)
                    .filter((f) => /\.tsx?$/.test(f))
                    .some((f) =>
                        /import \{[^}]*\b\w+ as \w+Primitive\b/.test(
                            read(path.join(parts, f)),
                        ),
                    );
                expect(aliased).toBe(true);
            });

            it("is styled by one family with zero variants (S4)", () => {
                const families = (item?.files ?? [])
                    .map((f) => f.path)
                    .filter((p) => p.startsWith("registry/families/"));
                expect(families).toEqual([
                    `registry/families/${special.family}`,
                ]);
                const source = code(
                    read(path.join(REGISTRY, "families", special.family)),
                );
                expect(source).not.toMatch(/\bvariants\s*:/);
                // No `!important` (S5): a `!` before a utility.
                expect(source).not.toMatch(/[\s`"]![a-z-]+[\w/[\]-]*/);
            });

            it("has exactly one template, Template.Simple (S6)", () => {
                const source = code(
                    read(
                        path.join(
                            REGISTRY,
                            "ui",
                            special.item,
                            "templates/index.ts",
                        ),
                    ),
                );
                const template = source.match(
                    /const Template = \{([^}]*)\}/,
                )?.[1];
                expect(
                    template
                        ?.split(",")
                        .map((entry) => entry.trim().split(":")[0])
                        .filter(Boolean),
                ).toEqual(["Simple"]);
            });

            it("has a docs page, an overview row, a sidebar entry and scenarios (S7)", () => {
                const page = path.join(
                    REPO,
                    "site/docs/special",
                    `${special.item}.mdx`,
                );
                expect(existsSync(page), page).toBe(true);
                expect(read(page)).toContain(
                    `<InstallCommand item="${special.item}" />`,
                );
                expect(OVERVIEW).toMatch(
                    new RegExp(
                        `^\\| \\[[^\\]]+\\]\\(/docs/special/${special.item}\\) \\|.*\\| \`${special.item}\` \\|`,
                        "m",
                    ),
                );
                expect(SIDEBAR).toContain(`"special/${special.item}"`);
                const own = SCENARIOS.filter((f) =>
                    f.startsWith(`${special.item}-`),
                );
                expect(own).toContain(`${special.item}-matrix.tsx`);
                expect(own).toContain(`${special.item}-parts.tsx`);
            });
        });
    }

    it("lists every special item the registry ships", () => {
        // A registry:ui item over an ecosystem package is a special item.
        const shipped = ITEMS.filter(
            (i) =>
                i.type === "registry:ui" &&
                (i.dependencies ?? []).some(
                    (d) =>
                        d.startsWith("@fragiola/") &&
                        !d.startsWith("@fragiola/primitives-react"),
                ),
        ).map((i) => i.name);
        expect(shipped.sort()).toEqual(SPECIALS.map((s) => s.item).sort());
    });
});

// Vue (frameworks.ts) ships each special item over the library's Vue
// adapter (`@fragiola/<library>-vue`), with React's name, family and one
// template; the namespace is `registry/ui/<item>/index.ts`, the parts its
// SFCs (registry/frameworks/vue/ui/<item>/). A special item still pending in
// Vue (frameworks-pending.ts) is skipped here; tests/frameworks.test.ts
// holds the pending list.
const VUE_ITEMS: Item[] = JSON.parse(
    read(path.join(REGISTRY, "frameworks/vue/registry.json")),
).items;
const VUE_UI = path.join(REGISTRY, "frameworks/vue/ui");

describe("every special item follows S1–S8 in Vue", () => {
    it("ports every special item to Vue, or keeps it pending", () => {
        const pending = new Set(PENDING.vue ?? []);
        expect(
            SPECIALS.filter(
                (special) =>
                    !pending.has(special.item) &&
                    !VUE_ITEMS.some((i) => i.name === special.item),
            ).map((special) => special.item),
        ).toEqual([]);
    });

    for (const special of SPECIALS) {
        const item = VUE_ITEMS.find((i) => i.name === special.item);
        if (!item) continue;
        const adapter = special.adapter.replace(/-react$/, "-vue");
        const folder = path.join(VUE_UI, special.item);
        const sources = readdirSync(folder, { recursive: true })
            .map(String)
            .filter((f) => /\.(?:vue|ts)$/.test(f))
            .map((f) => read(path.join(folder, f)));

        describe(special.item, () => {
            it("is one registry:ui item, its namespace at ui/<item>/index.ts (S1)", () => {
                expect(item.type).toBe("registry:ui");
                expect(item.files.map((f) => f.path)).toContain(
                    `registry/ui/${special.item}/index.ts`,
                );
            });

            it("depends on the Vue adapter only, at the pinned range (S2)", () => {
                const range = RANGES[adapter];
                expect(range, "packages/registry/package.json").toMatch(
                    /^\^0\.\d+\.\d+$/,
                );
                const ecosystem = (item.dependencies ?? []).filter(
                    (d) =>
                        d.startsWith("@fragiola/") &&
                        !d.startsWith("@fragiola/primitives-vue"),
                );
                expect(ecosystem).toEqual([`${adapter}@${range}`]);
            });

            it("is excluded from the release-age guard at that version (S8)", () => {
                const version = RANGES[adapter]?.slice(1);
                expect(WORKSPACE).toContain(`'${adapter}@${version}'`);
            });

            it("exports one namespace over the package's aliased one (S3)", () => {
                const source = code(read(path.join(folder, "index.ts")));
                expect(source.match(/^export\b.*$/gm)).toEqual([
                    `export const ${special.namespace} = {`,
                ]);
                expect(
                    sources.some((source) =>
                        /import \{[^}]*\b\w+ as \w+Primitive\b/.test(source),
                    ),
                ).toBe(true);
            });

            it("is styled by React's one family (S4)", () => {
                expect(
                    item.files
                        .map((f) => f.path)
                        .filter((p) => p.startsWith("registry/families/")),
                ).toEqual([`registry/families/${special.family}`]);
            });

            it("has exactly one template, Template.Simple (S6)", () => {
                const source = code(
                    read(path.join(folder, "templates/index.ts")),
                );
                const template = source.match(
                    /const Template = \{([^}]*)\}/,
                )?.[1];
                expect(
                    template
                        ?.split(",")
                        .map((entry) => entry.trim().split(":")[0])
                        .filter(Boolean),
                ).toEqual(["Simple"]);
            });
        });
    }
});

// Angular (frameworks.ts) ships each special item over the library's
// Angular adapter (`@fragiola/<library>-angular`), with React's name, family
// and one template, in React's module layout: the namespace is the item's
// array in `registry/ui/<item>.ts` (`SPLITTER`), its parts directives named
// after their member (`SplitterGroup`, `[fuiSplitterGroup]`) in
// `ui/<item>/parts.ts` and beside it, over the adapter's directives aliased
// `…Primitive`. A special item still pending in Angular is skipped here;
// tests/frameworks.test.ts holds the pending list.
const ANGULAR_ITEMS: Item[] = JSON.parse(
    read(path.join(REGISTRY, "frameworks/angular/registry.json")),
).items;
const ANGULAR_UI = path.join(REGISTRY, "frameworks/angular/ui");

/** `GridLayout` → `GRID_LAYOUT`. */
const screamingSnake = (name: string) =>
    name.replace(/([a-z0-9])([A-Z])/g, "$1_$2").toUpperCase();

describe("every special item follows S1–S8 in Angular", () => {
    it("ports every special item to Angular, or keeps it pending", () => {
        const pending = new Set(PENDING.angular ?? []);
        expect(
            SPECIALS.filter(
                (special) =>
                    !pending.has(special.item) &&
                    !ANGULAR_ITEMS.some((i) => i.name === special.item),
            ).map((special) => special.item),
        ).toEqual([]);
    });

    for (const special of SPECIALS) {
        const item = ANGULAR_ITEMS.find((i) => i.name === special.item);
        if (!item) continue;
        const adapter = special.adapter.replace(/-react$/, "-angular");
        const folder = path.join(ANGULAR_UI, special.item);
        const sources = [
            read(path.join(ANGULAR_UI, `${special.item}.ts`)),
            ...readdirSync(folder, { recursive: true })
                .map(String)
                .filter((f) => f.endsWith(".ts"))
                .map((f) => read(path.join(folder, f))),
        ];

        describe(special.item, () => {
            it("is one registry:ui item, its namespace at ui/<item>.ts (S1)", () => {
                expect(item.type).toBe("registry:ui");
                expect(item.files.map((f) => f.path)).toContain(
                    `registry/ui/${special.item}.ts`,
                );
            });

            it("depends on the Angular adapter only, at the pinned range (S2)", () => {
                const range = RANGES[adapter];
                expect(range, "packages/registry/package.json").toMatch(
                    /^\^0\.\d+\.\d+$/,
                );
                const ecosystem = (item.dependencies ?? []).filter(
                    (d) =>
                        d.startsWith("@fragiola/") &&
                        !d.startsWith("@fragiola/primitives-angular"),
                );
                expect(ecosystem).toEqual([`${adapter}@${range}`]);
            });

            it("is excluded from the release-age guard at that version (S8)", () => {
                const version = RANGES[adapter]?.slice(1);
                expect(WORKSPACE).toContain(`'${adapter}@${version}'`);
            });

            it("exports one namespace array over the package's aliased directives (S3)", () => {
                const source = code(
                    read(path.join(ANGULAR_UI, `${special.item}.ts`)),
                );
                expect(source.match(/^export\b.*$/gm)).toEqual([
                    `export const ${screamingSnake(special.namespace)} = [`,
                ]);
                expect(
                    sources.some((source) =>
                        /import \{[^}]*\b\w+ as \w+Primitive\b/.test(source),
                    ),
                ).toBe(true);
            });

            it("is styled by React's one family (S4)", () => {
                expect(
                    item.files
                        .map((f) => f.path)
                        .filter((p) => p.startsWith("registry/families/")),
                ).toEqual([`registry/families/${special.family}`]);
            });

            it("has exactly one template, <Namespace>TemplateSimple (S6)", () => {
                const source = code(
                    read(path.join(folder, "templates/index.ts")),
                );
                expect(
                    [...source.matchAll(/\b(\w*Template\w*)\b/g)]
                        .map(([, name]) => name)
                        .filter((name, i, all) => all.indexOf(name) === i),
                ).toEqual([`${special.namespace}TemplateSimple`]);
            });
        });
    }
});

describe("one design across Special", () => {
    const FAMILIES = SPECIALS.map((s) => s.family);

    it("composes the grip, never spells it (foundation.grip)", () => {
        // The drag handle's square: Grid Layout's, DnD's and Query Builder's.
        for (const member of [tile.dragHandle, drag.handle, query.handle]) {
            expect(composes(member, foundation.grip)).toEqual([]);
        }
        const spelled =
            /inline-flex\s+size-6\s+shrink-0\s+items-center\s+justify-center\s+rounded-md/;
        const offenders = FAMILIES.filter((family) =>
            spelled.test(code(read(path.join(REGISTRY, "families", family)))),
        );
        expect(offenders).toEqual([]);
    });

    it("composes the panel frame, never spells it (foundation.panel)", () => {
        // Data Grid's frame, shared by Flow, Event Calendar, Gantt and the
        // pivot's table.
        for (const member of [
            sheet.root,
            pivot.frame,
            graph.root,
            schedule.dayGrid,
            schedule.timeGrid,
            timeline.root,
        ]) {
            expect(composes(member, foundation.panel)).toEqual([]);
        }
        const spelled =
            /rounded-lg\s+border\s+border-palette-line\s+bg-palette-base/;
        const offenders = FAMILIES.filter((family) =>
            spelled.test(code(read(path.join(REGISTRY, "families", family)))),
        );
        expect(offenders).toEqual([]);
    });

    it("draws the drop box as one box: a 2px ring stroke over ring/15", () => {
        // Where a drop lands, or the box around what it drops into.
        for (const [name, member] of Object.entries({
            "dock.dropIndicator": dock.dropIndicator,
            "tile.placeholder": tile.placeholder,
            "tree.dropIndicator": tree.dropIndicator,
            "query.dropIndicator": query.dropIndicator,
            "pivot.dropIndicator": pivot.dropIndicator,
            "schedule.dragPreview": schedule.dragPreview,
            "timeline.dragPreview": timeline.dragPreview,
            "timeline.dropIndicator": timeline.dropIndicator,
        })) {
            expect(
                has(
                    member,
                    "border-2",
                    "border-palette-ring",
                    "bg-palette-ring/15",
                ),
                name,
            ).toEqual([]);
        }
        // A drop target that owns its geometry: the same box as an outline.
        for (const [name, member] of Object.entries({
            "drag.droppable": drag.droppable,
            "drag.swappable": drag.swappable,
            "pivot.area": pivot.area,
            "file.dropZone": file.dropZone,
        })) {
            expect(
                has(
                    member,
                    "outline-2",
                    "-outline-offset-2",
                    "outline-palette-ring",
                    "bg-palette-ring/15",
                ),
                name,
            ).toEqual([]);
        }
        // The tree that is the target (a drag from another tree, a
        // keyboard drag) frames itself with the same 2px stroke; it has no
        // fill, since its rows keep their own.
        expect(
            has(
                tree.root,
                "outline-2",
                "-outline-offset-2",
                "outline-palette-ring",
            ),
        ).toEqual([]);
        expect(values(tree.root).has("outline-1")).toBe(false);
    });

    it("draws the empty drop area as one box: a 1px dashed line, rounded-lg", () => {
        // Where an item can be dropped into a list with none. A border
        // where the box is the family's own element, an outline where it is
        // the app's (`drag.sortableGroup`).
        expect(
            has(
                query.empty,
                "rounded-lg",
                "border",
                "border-dashed",
                "border-palette-line",
            ),
        ).toEqual([]);
        expect(
            has(
                pivot.area,
                "rounded-lg",
                "border",
                "border-dashed",
                "border-palette-line",
            ),
        ).toEqual([]);
        expect(
            has(
                drag.sortableGroup,
                "rounded-lg",
                "outline-1",
                "outline-dashed",
                "outline-palette-line",
            ),
        ).toEqual([]);
    });

    it("draws the drop line as one line: 2px of ring, under the pointer", () => {
        for (const [name, member] of Object.entries({
            "tree.dropIndicator": tree.dropIndicator,
            "query.dropIndicator": query.dropIndicator,
            "timeline.dropIndicator": timeline.dropIndicator,
        })) {
            expect(
                has(
                    member,
                    "border-t-2",
                    "border-palette-ring",
                    "pointer-events-none",
                ),
                name,
            ).toEqual([]);
        }
        // Pivot Table's line runs either way: a 2px bar of the same colour.
        expect(
            has(
                pivot.dropIndicator,
                "h-0.5",
                "w-0.5",
                "bg-palette-ring",
                "pointer-events-none",
            ),
        ).toEqual([]);
    });

    it("draws a selection box as one box: a 1px ring stroke over ring/15", () => {
        for (const member of [graph.selectionBox, schedule.selection]) {
            expect(
                has(
                    member,
                    "border",
                    "border-palette-ring",
                    "bg-palette-ring/15",
                ),
            ).toEqual([]);
        }
    });

    it("lifts a held item with the overlay shadow, and dims what it leaves", () => {
        for (const [name, member] of Object.entries({
            "tile.item": tile.item,
            "drag.draggable": drag.draggable,
            "graph.node": graph.node,
            "schedule.segment": schedule.segment,
            "schedule.timeEvent": schedule.timeEvent,
            "timeline.bar": timeline.bar,
        })) {
            expect(has(member, "shadow-lg"), name).toEqual([]);
        }
        // What leaves room behind it while a copy moves: half.
        for (const [name, member] of Object.entries({
            "drag.placeholder": drag.placeholder,
            "tree.row": tree.row,
            "schedule.segment": schedule.segment,
            "schedule.timeEvent": schedule.timeEvent,
            "graph.edgePath": graph.edgePath,
            "tile.item": tile.item,
        })) {
            expect(has(member, "opacity-50"), name).toEqual([]);
            expect(values(member).has("opacity-60"), name).toBe(false);
            expect(values(member).has("opacity-40"), name).toBe(false);
        }
    });

    it("floats a copy under the pointer as a held item: shadow-lg, scale-102", () => {
        for (const [name, member] of Object.entries({
            "tile.dragPreview": tile.dragPreview,
            "drag.overlay": drag.overlay,
            "pivot.dragPreview": pivot.dragPreview,
            // held in place, where its size is no one's geometry
            "tile.item": tile.item,
            "drag.draggable": drag.draggable,
        })) {
            expect(has(member, "shadow-lg", "scale-102"), name).toEqual([]);
        }
        // A card's copy is the overlay tier.
        for (const member of [tile.dragPreview, drag.overlay]) {
            expect(composes(member, foundation.overlay)).toEqual([]);
        }
    });

    it("shows the grab hand where an item drags, and the grabbing one while held", () => {
        for (const [name, member] of Object.entries({
            "tile.item": tile.item,
            "tile.dragHandle": tile.dragHandle,
            "drag.draggable": drag.draggable,
            "drag.handle": drag.handle,
            "query.handle": query.handle,
            "graph.node": graph.node,
            "graph.group": graph.group,
        })) {
            expect(has(member, "cursor-grab", "cursor-grabbing"), name).toEqual(
                [],
            );
        }
    });

    it("renames in place with one field: Field.Row two steps short, Input at a row's padding", () => {
        // Tree's Rename and Dockable's TabRename.
        expect(dock.tabRenameFrame()).toBe(tree.renameFrame());
        expect(dock.tabRenameInput()).toBe(tree.renameInput());
    });

    it("refuses a drop with one palette: danger", () => {
        for (const member of [
            tile.refused,
            drag.refused,
            graph.refused,
            timeline.danger,
        ]) {
            expect(member()).toBe("palette-danger");
        }
    });

    it("heads a grid on soft, ruled by line", () => {
        for (const [name, member] of Object.entries({
            "sheet.headerRow": sheet.headerRow,
            "pivot.corner": pivot.corner,
            "schedule.columnHeaders": schedule.columnHeaders,
            "timeline.scaleRow": timeline.scaleRow,
        })) {
            expect(has(member, "bg-palette-soft"), name).toEqual([]);
        }
        for (const [name, member] of Object.entries({
            "sheet.headerCell": sheet.headerCell,
            "pivot.headerCell": pivot.headerCell,
            "schedule.columnHeaders": schedule.columnHeaders,
            "timeline.scaleRow": timeline.scaleRow,
        })) {
            expect(
                has(member, "border-b", "border-palette-line"),
                name,
            ).toEqual([]);
        }
        // A column's title: contrast at medium weight. A time axis's labels
        // (a day, an hour): secondary text-xs at the same weight, today in
        // contrast at that weight.
        for (const member of [sheet.headerCell, pivot.headerCell]) {
            expect(has(member, "font-medium", "text-palette-contrast")).toEqual(
                [],
            );
        }
        for (const member of [schedule.columnHeader, timeline.scaleCell]) {
            expect(
                has(
                    member,
                    ...classes(foundation.secondary),
                    "text-xs",
                    "font-medium",
                ),
            ).toEqual([]);
            expect(classes(member)).toContain(
                "data-today:text-palette-contrast",
            );
            expect(values(member).has("font-semibold")).toBe(false);
        }
    });

    it("pads a grid's cells alike, with secondary text", () => {
        for (const [name, member] of Object.entries({
            "sheet.cell": sheet.cell,
            "pivot.cell": pivot.cell,
            "timeline.cell": timeline.cell,
        })) {
            expect(has(member, "px-3", "text-palette-accent/85"), name).toEqual(
                [],
            );
        }
    });

    it("indents a level by four steps, the first three steps in", () => {
        // A tree row is two steps in, inside its root's one.
        expect(tree.row()).toContain("*var(--spacing)*4+var(--spacing)*2)");
        expect(tree.root()).toContain("p-1");
        expect(pivot.headerCell()).toContain(
            "*var(--spacing)*4+var(--spacing)*3)",
        );
        expect(timeline.nameCell()).toContain(
            "*var(--spacing)*4+var(--spacing)*3)",
        );
    });

    it("rings focus inside a grid inset (foundation.focusInset)", () => {
        for (const [name, member] of Object.entries({
            "pivot.cell": pivot.cell,
            "pivot.headerCell": pivot.headerCell,
            "schedule.day": schedule.day,
            "schedule.slot": schedule.slot,
            "timeline.cell": timeline.cell,
            "timeline.timelineCell": timeline.timelineCell,
        })) {
            expect(composes(member, foundation.focusInset), name).toEqual([]);
        }
        // Data Grid rings its active cell from its own state, with the
        // same values.
        expect(
            has(
                sheet.cell,
                "outline-2",
                "-outline-offset-2",
                "outline-palette-ring",
            ),
        ).toEqual([]);
    });
});
