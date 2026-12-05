import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { drag } from "../registry/families/drag";
import { foundation } from "../registry/families/foundation";
import { query } from "../registry/families/query";
import { tile } from "../registry/families/tile";
import { tree } from "../registry/families/tree";

// ─── The query family ───────────────────────────────────────────────────────
// ui/query-builder dresses Query Builder's headless parts with `query`. A
// class that does not exist is caught by the compile guard; what is caught
// here is a class that exists and is wrong for a query builder — a palette
// that would swallow a swap, a fill an invalid node would turn into a red
// block, an opacity that compounds down the nesting, a value that drifts
// from the family it was taken from, a part that stops mirroring the
// package.

const classes = (member: () => string) => member().split(/\s+/).filter(Boolean);

const REGISTRY = path.resolve(import.meta.dirname, "../registry");
const LAYER = path.join(REGISTRY, "ui/query-builder");

async function layerSources(dir = LAYER): Promise<string[]> {
    const files: string[] = [];
    for (const entry of await readdir(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) files.push(...(await layerSources(full)));
        else files.push(full);
    }
    return files;
}

describe("query family", () => {
    it("has zero variants — variation is a named member", () => {
        for (const [name, member] of Object.entries(query)) {
            const variants = (member as { variants?: object }).variants ?? {};
            expect(Object.keys(variants), name).toEqual([]);
        }
    });

    it("declares no palette: groups nest, so the parts paint from the one in scope", () => {
        for (const [name, member] of Object.entries(query)) {
            expect(
                classes(member).filter((c) =>
                    /^palette-/.test(c.split(":").pop() ?? ""),
                ),
                name,
            ).toEqual([]);
        }
    });

    it("gives a group and a rule no fill, so an invalid node is red strokes, never a red block", () => {
        // `[data-invalid]` applies palette-danger, whose `base` is a solid
        // red: a node painting `bg-palette-base` would become one.
        for (const name of [
            "root",
            "group",
            "rules",
            "item",
            "rule",
        ] as const) {
            expect(
                classes(query[name]).filter((c) =>
                    /^bg-palette-(?:base|soft|contrast)/.test(c),
                ),
                name,
            ).toEqual([]);
        }
    });

    it("draws a group with the panel's edge, without its fill (S4)", () => {
        const panel = classes(foundation.panel);
        for (const shared of ["rounded-lg", "border", "border-palette-line"]) {
            expect(classes(query.group), shared).toContain(shared);
            expect(panel, shared).toContain(shared);
        }
        expect(panel).toContain("bg-palette-base");
    });

    it("indents a group's children by one tree level (S4)", () => {
        // Four spacing steps, logical: the tree's indentation per level.
        expect(classes(query.rules)).toContain("ps-4");
        expect(classes(query.empty)).toContain("ms-4");
        expect(
            classes(tree.row).some((c) =>
                c.includes("var(--tree-depth)*var(--spacing)*4"),
            ),
        ).toBe(true);
    });

    it("never compounds a dimmed state down the nesting", () => {
        // A disabled node's controls dim themselves; the node adds nothing.
        // Only the outermost muted node dims.
        for (const name of ["group", "rule"] as const) {
            const own = classes(query[name]);
            expect(
                own.filter((c) => c.startsWith("data-disabled:")),
                name,
            ).toEqual([]);
            expect(
                own.filter((c) => c.startsWith("data-muted:")),
                name,
            ).toEqual(["data-muted:not-in-data-muted:opacity-50"]);
        }
    });

    it("styles every state attribute the package documents", () => {
        // ../query-builder/site/docs (concepts, the drag and drop guide).
        // `data-invalid` arrives by palette inheritance (global.css); the
        // path and the node id name an element, they are not a look.
        const written = Object.values(query)
            .flatMap((member) => classes(member))
            .join(" ");
        for (const state of [
            "dragging",
            "drop-target",
            "disabled",
            "muted",
            "empty",
            "copy",
            "\\[position=before\\]",
            "\\[position=after\\]",
            "\\[position=inside\\]",
        ]) {
            expect(
                new RegExp(`data-${state}(?![\\w-])`).test(written),
                state,
            ).toBe(true);
        }
        // The layer's one attribute: the handles grab only where it drags.
        expect(classes(query.handle)).toContain(
            "group-data-draggable/query:not-data-disabled:not-data-dragging:cursor-grab",
        );
        expect(classes(query.root)).toContain("group/query");
    });

    it("draws the handle with the other drag handles' values (S4)", () => {
        // drag.handle and tile.dragHandle: a grip button.
        const own = classes(query.handle);
        for (const shared of [
            "inline-flex",
            "size-6",
            "shrink-0",
            "items-center",
            "justify-center",
            "rounded-md",
            "text-palette-accent/85",
            "transition-colors",
            "duration-150",
            "[&_svg]:pointer-events-none",
            "[&_svg:not([class*='size-'])]:size-icon",
        ]) {
            expect(own, shared).toContain(shared);
            expect(classes(drag.handle), shared).toContain(shared);
            expect(classes(tile.dragHandle), shared).toContain(shared);
        }
        for (const lit of ["bg-palette-soft", "text-palette-contrast"]) {
            expect(own).toContain(`data-dragging:${lit}`);
            expect(classes(tile.dragHandle)).toContain(`data-dragging:${lit}`);
            expect(own).toContain(`not-data-disabled:hover:${lit}`);
        }
        expect(own).toContain("focus-visible:outline-2");
        expect(own).toContain("focus-visible:outline-palette-ring");
    });

    it("draws a drop target with the libraries' drop outline (S4)", () => {
        const own = classes(query.rules);
        for (const value of [
            "outline-2",
            "-outline-offset-2",
            "outline-dashed",
            "outline-palette-ring",
            "bg-palette-ring/15",
        ]) {
            expect(own, value).toContain(`data-drop-target:${value}`);
            expect(classes(drag.droppable), value).toContain(
                `data-dnd-over:${value}`,
            );
        }
    });

    it("draws the drop indicator as the tree's (S4)", () => {
        const own = classes(query.dropIndicator);
        const theirs = classes(tree.dropIndicator);
        for (const shared of [
            "pointer-events-none",
            "z-10",
            "border-palette-ring",
        ]) {
            expect(own, shared).toContain(shared);
            expect(theirs, shared).toContain(shared);
        }
        expect(own).toContain("not-data-[position=inside]:border-t-2");
        expect(theirs).toContain("not-data-[drop-position=inside]:border-t-2");
        expect(own).toContain("data-[position=inside]:border-2");
        expect(theirs).toContain("data-[drop-position=inside]:border-2");
        // The dragged node dims as a source an overlay shows.
        for (const name of ["group", "rule"] as const) {
            expect(classes(query[name])).toContain("data-dragging:opacity-50");
        }
        expect(classes(drag.placeholder)).toContain(
            "data-dnd-dragging:opacity-50",
        );
    });

    it("writes the inline axis logically (RTL)", () => {
        for (const [name, member] of Object.entries(query)) {
            expect(
                classes(member).filter((c) =>
                    /(?:^|:)-?(?:pl|pr|ml|mr|left|right|border-l|border-r|rounded-[lr])(?:-|$)/.test(
                        c,
                    ),
                ),
                name,
            ).toEqual([]);
        }
    });

    it("composes the registry's controls, never markup of its own (field)", async () => {
        // Every control is a registry item (rule 3: the box is the field's).
        const sources = await Promise.all(
            (await layerSources()).map(async (file) => ({
                name: path.relative(LAYER, file),
                text: await readFile(file, "utf-8"),
            })),
        );
        const text = (name: string) =>
            sources.find((source) => source.name === name)?.text ?? "";
        for (const [file, imports] of Object.entries({
            "controls/selects.tsx": ['"#/ui/select"'],
            "controls/combinator-control.tsx": ['"#/ui/segmented-control"'],
            "controls/actions.tsx": ['"#/atoms/clickable"'],
            "values/text-value.tsx": ['"#/ui/field"', '"#/atoms/fields"'],
            "values/list-value.tsx": ['"#/ui/tags-input"'],
            "values/select-value.tsx": ['"#/ui/select"'],
            "values/multiselect-value.tsx": [
                '"#/ui/combobox"',
                '"#/families/field"',
            ],
            "values/boolean-value.tsx": ['"#/ui/switch"'],
        })) {
            for (const entry of imports) {
                expect(text(file), `${file} ${entry}`).toContain(entry);
            }
            // no raw control element of its own
            expect(text(file).replace(/^\s*\/\/.*$/gm, ""), file).not.toMatch(
                /<(?:input|select|button)\b/,
            );
        }
        // The multiple select's chips are the field's box (`field.row`).
        expect(text("values/multiselect-value.tsx")).toMatch(
            /field\.row\(\),\s*query\.chips\(\)/,
        );
        // A data-slot only on the elements the parts render themselves: a
        // registry item keeps its own.
        for (const { name, text: source } of sources) {
            if (name === "parts.tsx") continue;
            expect(source, name).not.toMatch(/data-slot=/);
        }
    });

    it("mirrors the package's parts, aliased, and re-exports no model API (S2, S3)", async () => {
        const parts = await readFile(path.join(LAYER, "parts.tsx"), "utf-8");
        expect(parts).toContain("QueryBuilder as QueryBuilderPrimitive");
        expect(parts).toContain(
            'from "@fragiola/query-builder-react/drag-and-drop"',
        );
        expect(parts).toContain("DropIndicator as DropIndicatorPrimitive");
        for (const part of [
            "Root",
            "Group",
            "Rules",
            "Rule",
            "Combinator",
            "Not",
            "Handle",
            "Empty",
        ]) {
            expect(parts).toContain(`<QueryBuilderPrimitive.${part}`);
        }
        const namespace = await readFile(
            path.join(REGISTRY, "ui/query-builder.tsx"),
            "utf-8",
        );
        expect(namespace).not.toMatch(
            /^import[^;]*from "@fragiola\/query-builder-react/m,
        );
        expect(namespace).not.toMatch(/^export (?!const QueryBuilder = )/m);
        expect(
            namespace
                .match(/export const QueryBuilder = \{([\s\S]*?)\};/)?.[1]
                ?.match(/\w+/g),
        ).toEqual([
            "Template",
            "Root",
            "Group",
            "Header",
            "Actions",
            "Rules",
            "Rule",
            "Combinator",
            "Not",
            "Handle",
            "Empty",
            "DropIndicator",
            "CombinatorControl",
            "FieldSelect",
            "OperatorSelect",
            "ValueSourceSelect",
            "Value",
            "AddRule",
            "AddGroup",
            "Clone",
            "Remove",
        ]);
    });

    it("leaves Template.Simple with no style of its own", async () => {
        // The template rules: nothing beyond the parts — no tv(), no class,
        // no family member. The one className goes to the Root.
        const source = await readFile(
            path.join(LAYER, "templates/simple.tsx"),
            "utf-8",
        );
        const code = source.replace(/^\s*\/\/.*$/gm, "");
        expect(code).not.toMatch(/\btv\(/);
        expect(code).not.toMatch(/className="/);
        expect(code).not.toMatch(/#\/families\//);
        expect(code.match(/className=\{/g)).toEqual(["className={"]);
        expect(code).toMatch(
            /<Root<T, F> model=\{model\} className=\{className\}/,
        );
        // Its own props stay under the ceiling of 7, flat: the rest is the
        // Root's, forwarded.
        const own =
            code.match(/"className"> & \{([\s\S]*?)\n\} & \{/)?.[1] ?? "";
        const props = own.match(/^\s+[\w"-]+\??:/gm) ?? [];
        expect(props.length).toBe(4);
        expect(code).not.toMatch(/\w+Props\??:/);
        // A drop indicator from the features, never from a prop.
        expect(code).toMatch(/feature\.name === "dragAndDrop"/);
    });
});
