import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { Gantt as GanttPrimitive } from "@fragiola/gantt-react";
import * as baselinesEntry from "@fragiola/gantt-react/baselines";
import * as criticalPathEntry from "@fragiola/gantt-react/critical-path";
import * as dragEntry from "@fragiola/gantt-react/drag";
import * as linkingEntry from "@fragiola/gantt-react/linking";
import * as reorderEntry from "@fragiola/gantt-react/reorder";
import * as schedulingEntry from "@fragiola/gantt-react/scheduling";
import * as selectionEntry from "@fragiola/gantt-react/selection";
import * as workingTimeEntry from "@fragiola/gantt-react/working-time";
import * as zoomEntry from "@fragiola/gantt-react/zoom";
import { describe, expect, it } from "vitest";
import { chip } from "../registry/families/chip";
import { dock } from "../registry/families/dock";
import { foundation } from "../registry/families/foundation";
import { graph } from "../registry/families/graph";
import { pivot } from "../registry/families/pivot";
import { sheet } from "../registry/families/sheet";
import { tile } from "../registry/families/tile";
import { timeline } from "../registry/families/timeline";
import { tree } from "../registry/families/tree";

// ─── The timeline family ────────────────────────────────────────────────────
// ui/gantt dresses the Gantt chart's headless parts with `timeline`. A class
// that does not exist is caught by the compile guard; what is caught here is
// a class that exists and is wrong for a Gantt chart — geometry the engine
// owns, a transition that would make a dragged bar lag, a palette that would
// swallow a swap, a literal colour, a value that drifts from the family it
// was taken from, a part that stops mirroring the package, a feature entry
// imported where it is not styled.

const classes = (member: () => string) => member().split(/\s+/).filter(Boolean);

const REGISTRY = path.resolve(import.meta.dirname, "../registry");
const LAYER = path.join(REGISTRY, "ui/gantt");

async function layerSources(dir = LAYER): Promise<string[]> {
    const files: string[] = [];
    for (const entry of await readdir(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) files.push(...(await layerSources(full)));
        else files.push(full);
    }
    return files;
}

const read = (file: string) => readFile(path.join(LAYER, file), "utf-8");

const declared = (c: string) => /^palette-/.test(c.split(":").pop() ?? "");

const parts = (entry: object) =>
    Object.keys(entry)
        .filter((name) => /^[A-Z][a-z]/.test(name))
        .sort();

const shares = (a: () => string, b: () => string, values: string[]) => {
    for (const c of values) {
        expect(classes(a), c).toContain(c);
        expect(classes(b), c).toContain(c);
    }
};

describe("timeline family", () => {
    it("has zero variants — variation is a named member", () => {
        for (const [name, member] of Object.entries(timeline)) {
            const variants = (member as { variants?: object }).variants ?? {};
            expect(Object.keys(variants), name).toEqual([]);
        }
    });

    it("declares a palette only in `danger`", () => {
        // Everything else paints from the palette in scope, so a palette
        // class on the root re-tints the rules, the bars, the links and the
        // focus, and one on a bar re-tints that task.
        for (const [name, member] of Object.entries(timeline)) {
            expect(classes(member).filter(declared), name).toEqual(
                name === "danger" ? ["palette-danger"] : [],
            );
        }
        // A palette is not a utility: behind a variant it compiles nothing.
        for (const member of Object.values(timeline)) {
            expect(
                classes(member).filter((c) => declared(c) && c.includes(":")),
            ).toEqual([]);
        }
    });

    it("adds no colour of its own: roles only, no literal in the layer", async () => {
        const paints = Object.values(timeline)
            .flatMap((member) => classes(member))
            .filter((c) =>
                /(?:^|:)(?:bg|text|border(?:-[a-z])?|ring|outline|fill|stroke|shadow)-(?:white|black|(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d)/.test(
                    c,
                ),
            );
        expect(paints).toEqual([]);
        const sources = [
            ...(await layerSources()),
            path.join(REGISTRY, "families/timeline.ts"),
        ];
        for (const file of sources) {
            const code = (await readFile(file, "utf-8")).replace(
                /^\s*\/\/.*$/gm,
                "",
            );
            expect(code, file).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
            expect(code, file).not.toMatch(/\brgba?\(|\bhsla?\(/);
        }
        // The links' arrow takes its link's stroke, whatever it is.
        expect(await read("parts.tsx")).toContain('fill="context-stroke"');
    });

    it("styles every state attribute the package documents", () => {
        // ../gantt/site/docs/concepts/state-attributes.mdx. `data-focused`
        // is the roving focus the focus ring already shows, `data-readonly`
        // and `data-expanded` on a row look the same (the toggle turns);
        // `data-critical` and `data-refused` turn the part's palette from
        // its state (`danger`), since a palette is not a utility.
        const written = Object.values(timeline)
            .flatMap((member) => classes(member))
            .join(" ");
        for (const state of [
            "expanded",
            "summary",
            "milestone",
            "selected",
            "critical",
            "dragging",
            "grabbed",
            "disabled",
            "today",
            "non-working",
            "unit",
            "edge",
            "end",
            "drop-position",
        ]) {
            expect(
                new RegExp(
                    `data-${state}(?![\\w-])|data-\\[${state}[=$*]`,
                ).test(written),
                state,
            ).toBe(true);
        }
        expect(classes(timeline.row)).toEqual(
            expect.arrayContaining(classes(foundation.selected)),
        );
    });

    it("sets no geometry the engine owns", () => {
        // A row's place and height, a bar's, a scale cell's and a
        // baseline's inline place and size, the progress's inline size, the
        // drag preview's and the drop indicator's box are the package's
        // inline style: these classes would do nothing, or fight it. The
        // block axis inside a row (a bar's and a baseline's inset and
        // height) is the app's, set from the spacing scale; a pseudo-element
        // is the member's own.
        const inline =
            /^(?:[\w-]+:)*(?:fixed|sticky|start-|end-|left-|right-|inset-x-|inset-\d|w-|size-|translate-x|min-w-|max-w-)/;
        const block =
            /^(?:[\w-]+:)*(?:fixed|sticky|top-|bottom-|inset-y-|inset-\d|h-|size-|translate-y|min-h-|max-h-)/;
        for (const name of ["row", "scaleCell", "dragPreview"] as const) {
            expect(
                classes(timeline[name]).filter(
                    (c) =>
                        (inline.test(c) || block.test(c)) &&
                        !/(?:after|before):/.test(c),
                ),
                name,
            ).toEqual([]);
        }
        for (const name of ["bar", "baseline", "progress"] as const) {
            expect(
                classes(timeline[name]).filter(
                    (c) =>
                        inline.test(c) &&
                        !/(?:after|before):/.test(c) &&
                        c !== "start-0",
                ),
                name,
            ).toEqual([]);
        }
        // The drop indicator's 2px line straddles the row's edge (`-mt-px`).
        expect(
            classes(timeline.dropIndicator).filter(
                (c) => inline.test(c) || block.test(c),
            ),
        ).toEqual([]);
    });

    it("never transitions what the engine moves", () => {
        // A dragged, resized bar and its preview are drawn at the pointer:
        // only colours, shadows, opacity and the toggle's turn ease.
        for (const [name, member] of Object.entries(timeline)) {
            for (const c of classes(member)) {
                if (!/(?:^|:)transition/.test(c)) continue;
                expect(c, name).not.toMatch(
                    /transition(?:-all)?$|transform|translate|width|height|inset|top|left/,
                );
            }
        }
    });

    it("sets the list's geometry from the spacing scale (density)", () => {
        expect(classes(timeline.root)).toEqual(
            expect.arrayContaining([
                "[--gantt-name:--spacing(56)]",
                "[--gantt-column:--spacing(24)]",
            ]),
        );
        // The probe the Root measures the row height with: Data Grid's.
        expect(classes(timeline.probe)).toEqual(classes(sheet.probe));
        // A bar sits two steps inside its row; a baseline one step tall,
        // one step from the row's edge, in the step the bar leaves.
        expect(classes(timeline.bar)).toContain("inset-y-2");
        expect(classes(timeline.baseline)).toEqual(
            expect.arrayContaining(["bottom-1", "h-1"]),
        );
    });

    it("reads the list as Data Grid and the scale as its header (S4)", () => {
        for (const c of classes(foundation.panel)) {
            expect(classes(timeline.root), c).toContain(c);
        }
        shares(sheet.row, timeline.row, [
            "border-b",
            "border-palette-line",
            "bg-palette-base",
            ...classes(foundation.hoverRow),
            ...classes(foundation.selected),
        ]);
        // A cell: the table's padding and secondary text, `contrast` in a
        // selected row; opaque from its row's fill, as a pinned column.
        expect(classes(sheet.cell)).toEqual(
            expect.arrayContaining(["px-3", "text-palette-accent/85"]),
        );
        expect(classes(timeline.cell)).toEqual(
            expect.arrayContaining([
                "px-3",
                "text-palette-accent/85",
                "bg-inherit",
                "group-data-selected/timeline-row:text-palette-contrast",
            ]),
        );
        expect(sheet.cell()).toContain("data-pinned:bg-inherit");
        // The scale: the header's `soft`, a `line` rule below each row.
        shares(sheet.header, timeline.scale, ["bg-palette-soft"]);
        expect(classes(timeline.scaleRow)).toEqual(
            expect.arrayContaining([
                "bg-palette-soft",
                "border-b",
                "border-palette-line",
            ]),
        );
        expect(classes(sheet.headerCell)).toContain("font-medium");
        expect(classes(timeline.scaleCell)).toContain("font-medium");
        expect(classes(timeline.listHeader)).toEqual(
            expect.arrayContaining(["font-medium", "text-palette-contrast"]),
        );
        // A focused cell: the foundation's ring, inside (the grid packs).
        for (const name of ["cell", "timelineCell"] as const) {
            for (const c of classes(foundation.focusInset)) {
                expect(classes(timeline[name]), `${name} ${c}`).toContain(c);
            }
        }
    });

    it("turns, indents and hides the toggle as the tree does (S4)", () => {
        shares(tree.toggle, timeline.toggle, [
            "size-4",
            "shrink-0",
            "text-palette-accent/85",
            "transition-[rotate]",
            "duration-150",
            "motion-reduce:transition-none",
            "ltr:data-expanded:rotate-90",
            "rtl:-scale-x-100",
            "rtl:data-expanded:-rotate-90",
        ]);
        // A row that cannot expand keeps the toggle's room: the tree's leaf.
        expect(classes(tree.toggle)).toContain("data-leaf:invisible");
        expect(classes(timeline.toggle)).toContain("data-disabled:invisible");
        // Four steps per level: the tree's indentation. The first level
        // starts three steps in, as a tree row does (its root's one and its
        // own two) and as every grid cell's `px-3` and Pivot Table's row
        // headers do.
        expect(tree.row()).toContain("var(--spacing)*4+var(--spacing)*2");
        expect(timeline.nameCell()).toContain(
            "var(--spacing)*4+var(--spacing)*3",
        );
        expect(pivot.headerCell()).toContain(
            "var(--spacing)*4+var(--spacing)*3",
        );
    });

    it("draws a bar as the Badge's soft chip and a held one as a tile (S4)", () => {
        // A bar is an item on the grid (`rounded-sm`), not the chip's pill.
        expect(classes(timeline.bar)).toContain("rounded-sm");
        shares(chip.item, timeline.bar, [
            "bg-palette-soft",
            "text-xs",
            "font-medium",
        ]);
        expect(classes(timeline.bar)).toContain("text-palette-accent");
        expect(classes(timeline.progress)).toContain("bg-palette-accent");
        shares(tile.item, timeline.bar, ["data-dragging:shadow-lg"]);
        // The drag preview: the placeholder's dashed `ring` box over `ring/15`.
        for (const c of [
            "border-dashed",
            "border-palette-ring",
            "bg-palette-ring/15",
        ]) {
            expect(classes(tile.placeholder), c).toContain(c);
            expect(classes(timeline.dragPreview), c).toContain(`before:${c}`);
        }
    });

    it("strokes links as Flow's edges, and draws the drop as the tree's (S4)", () => {
        shares(graph.edgePath, timeline.link, [
            "fill-none",
            "stroke-palette-line",
            "stroke-2",
            "transition-[stroke]",
            "data-selected:stroke-palette-ring",
            "data-selected:stroke-[2.5px]",
        ]);
        shares(graph.connectionLine, timeline.linkPreview, [
            "fill-none",
            "stroke-palette-ring",
            "stroke-2",
            "[stroke-dasharray:6_4]",
        ]);
        shares(tree.dropIndicator, timeline.dropIndicator, [
            "border-palette-ring",
            "not-data-[drop-position=inside]:-mt-px",
            "not-data-[drop-position=inside]:border-t-2",
            "data-[drop-position=inside]:border-2",
        ]);
        expect(classes(dock.dropIndicator)).toContain("bg-palette-ring/15");
        expect(classes(timeline.dropIndicator)).toContain(
            "data-[drop-position=inside]:bg-palette-ring/15",
        );
    });

    it("keeps the inline axis logical (RTL)", () => {
        for (const [name, member] of Object.entries(timeline)) {
            const physical = classes(member).filter((c) =>
                /^(?:[\w-]+:)*-?(?:left|right|ml|mr|pl|pr|border-l|border-r|rounded-l|rounded-r|rounded-tl|rounded-tr|rounded-bl|rounded-br)-/.test(
                    c,
                ),
            );
            expect(physical, name).toEqual([]);
        }
        // What is centred on a point (a milestone's diamond, the progress
        // knob) moves the other way under RTL.
        expect(classes(timeline.bar)).toEqual(
            expect.arrayContaining([
                "ltr:data-milestone:before:-translate-x-1/2",
                "rtl:data-milestone:before:translate-x-1/2",
            ]),
        );
        expect(classes(timeline.progressHandle)).toEqual(
            expect.arrayContaining([
                "ltr:translate-x-1/2",
                "rtl:-translate-x-1/2",
            ]),
        );
    });
});

describe("the gantt layer", () => {
    it("mirrors the package's parts one-to-one, aliased (S3)", async () => {
        const core = await read("parts.tsx");
        expect(core).toContain("Gantt as GanttPrimitive");
        for (const part of Object.keys(GanttPrimitive)) {
            expect(core, part).toContain(`<GanttPrimitive.${part}`);
        }
        const namespace = await readFile(
            path.join(REGISTRY, "ui/gantt.tsx"),
            "utf-8",
        );
        const members =
            namespace
                .match(/export const Gantt = \{([\s\S]*?)\};/)?.[1]
                ?.match(/\w+/g) ?? [];
        for (const part of Object.keys(GanttPrimitive)) {
            expect(members, part).toContain(part);
        }
    });

    it("styles each feature entry's parts from that entry only (tree-shaking)", async () => {
        const features: [string, object, string[]][] = [
            [
                "drag",
                dragEntry,
                ["DragPreview", "ProgressHandle", "ResizeHandle"],
            ],
            ["linking", linkingEntry, ["LinkHandle", "LinkPreview"]],
            ["baselines", baselinesEntry, ["Baseline"]],
            ["reorder", reorderEntry, ["DropIndicator"]],
            ["selection", selectionEntry, []],
            ["zoom", zoomEntry, []],
            ["working-time", workingTimeEntry, []],
            ["scheduling", schedulingEntry, []],
            ["critical-path", criticalPathEntry, []],
        ];
        const namespace = await readFile(
            path.join(REGISTRY, "ui/gantt.tsx"),
            "utf-8",
        );
        for (const [entry, module, expected] of features) {
            expect(parts(module), entry).toEqual(expected);
            for (const part of expected) {
                expect(namespace, part).toMatch(
                    new RegExp(`^\\s+${part},$`, "m"),
                );
            }
        }
        // Each piece imports its own entry, and no other file of the layer
        // but the template imports a feature entry; the zoom's piece runs
        // the model's commands and imports none.
        // `/drag`'s file is `bar-drag.tsx`: a `drag.tsx` would share its name
        // with families/drag.ts, and the CLI rewrites an import to the
        // installed file of the same name.
        const files: Record<string, string> = { drag: "bar-drag" };
        for (const entry of ["drag", "linking", "baselines", "reorder"]) {
            const file = files[entry] ?? entry;
            const source = (await read(`features/${file}.tsx`)).replace(
                /^\s*\/\/.*$/gm,
                "",
            );
            expect(source, entry).toContain(
                `from "@fragiola/gantt-react/${entry}"`,
            );
            expect(source, entry).not.toMatch(
                new RegExp(`@fragiola/gantt-react/(?!${entry}")`),
            );
        }
        for (const file of ["parts.tsx", "layout.tsx", "features/zoom.tsx"]) {
            const code = (await read(file)).replace(/^\s*\/\/.*$/gm, "");
            expect(code, file).not.toMatch(/@fragiola\/gantt-react\//);
        }
    });

    it("re-exports no model API (S2)", async () => {
        const namespace = await readFile(
            path.join(REGISTRY, "ui/gantt.tsx"),
            "utf-8",
        );
        expect(namespace).not.toMatch(
            /^import[^;]*from "@fragiola\/gantt-react/m,
        );
        expect(namespace).not.toMatch(/^export (?!const Gantt = )/m);
    });

    it("keeps the row height on the spacing scale, unless the document sets it", async () => {
        const core = await read("parts.tsx");
        expect(core).toMatch(/Math\.round\(\(size \/ 10\) \* 9\)/);
        expect(core).toContain("model.state.settings.rowHeight");
        expect(core).toContain('model.run("settings.set"');
    });

    it("composes the registry for the zoom's buttons", async () => {
        const zoom = await read("features/zoom.tsx");
        expect(zoom).toContain('from "#/atoms/clickable"');
        expect(zoom).toContain('from "#/ui/button-group"');
        expect(zoom).toMatch(/<Clickable\.Button\s+variant="outline"/);
        // A piece that renders a registry item gives it no `data-slot` of
        // its own on the item (port report, Epic #201): only on the group.
        expect(zoom.match(/data-slot=/g)).toEqual(["data-slot="]);
    });

    it("leaves Template.Simple with no style of its own", async () => {
        // The template rules: nothing beyond the parts — no tv(), no class,
        // no family member. The one className goes to the Root.
        const source = await read("templates/simple.tsx");
        const code = source.replace(/^\s*\/\/.*$/gm, "");
        expect(code).not.toMatch(/\btv\(/);
        expect(code).not.toMatch(/className="/);
        expect(code).not.toMatch(/#\/families\//);
        expect(code.match(/className=\{/g)).toEqual(["className={"]);
        expect(code).toMatch(/className=\{className\}/);
        // Its own props stay under the ceiling of 7, flat: the three it
        // declares beside the Root's (defaultDocument, the selection's,
        // the engine's callbacks, className).
        const own =
            code.match(
                /"children" \| "model" \| "features" \| "render" \| "columns"\n?\s*> & \{([\s\S]*?)\n\};/,
            )?.[1] ?? "";
        const props = own.match(/^\s+[\w"-]+\??:/gm) ?? [];
        expect(props.length).toBe(3);
    });
});
