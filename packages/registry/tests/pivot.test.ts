import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { chip } from "../registry/families/chip";
import { dock } from "../registry/families/dock";
import { drag } from "../registry/families/drag";
import { pivot } from "../registry/families/pivot";
import { query } from "../registry/families/query";
import { sheet } from "../registry/families/sheet";
import { tree } from "../registry/families/tree";

// ─── The pivot family ───────────────────────────────────────────────────────
// ui/pivot-table dresses Pivot Table's headless parts with `pivot`. A class
// that does not exist is caught by the compile guard; what is caught here is
// a class that exists and is wrong for a pivot table — a palette that would
// swallow a swap, a value that drifts from Data Grid's (`sheet`, its
// sibling), from the chips, the tree's chevron or the libraries' drop
// marks, a part that stops mirroring the package.

const classes = (member: () => string) => member().split(/\s+/).filter(Boolean);

const REGISTRY = path.resolve(import.meta.dirname, "../registry");
const LAYER = path.join(REGISTRY, "ui/pivot-table");

async function layerSources(dir = LAYER): Promise<string[]> {
    const files: string[] = [];
    for (const entry of await readdir(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) files.push(...(await layerSources(full)));
        else files.push(full);
    }
    return files;
}

describe("pivot family", () => {
    it("has zero variants — variation is a named member", () => {
        for (const [name, member] of Object.entries(pivot)) {
            const variants = (member as { variants?: object }).variants ?? {};
            expect(Object.keys(variants), name).toEqual([]);
        }
    });

    it("declares no palette: a pivot paints from the one in scope", () => {
        for (const [name, member] of Object.entries(pivot)) {
            expect(
                classes(member).filter((c) =>
                    /^palette-/.test(c.split(":").pop() ?? ""),
                ),
                name,
            ).toEqual([]);
        }
    });

    it("shares Data Grid's cells: padding, row rule, header type and fill, body text (S4)", () => {
        // The values pivot and sheet share, pinned on both sides.
        const header = classes(pivot.headerCell);
        const cell = classes(pivot.cell);
        for (const shared of [
            "px-3",
            "border-b",
            "border-palette-line",
            "font-medium",
            "text-palette-contrast",
        ]) {
            expect(header, shared).toContain(shared);
            expect(classes(sheet.headerCell), shared).toContain(shared);
        }
        for (const shared of ["px-3", "text-palette-accent/85"]) {
            expect(cell, shared).toContain(shared);
            expect(classes(sheet.cell), shared).toContain(shared);
        }
        // The row rule: sheet draws it on the row, the pivot on each cell
        // (separate borders, so a sticky cell keeps its own).
        for (const shared of ["border-b", "border-palette-line"]) {
            expect(cell, shared).toContain(shared);
            expect(classes(sheet.row), shared).toContain(shared);
        }
        // The head's fill.
        expect(classes(sheet.header)).toContain("bg-palette-soft");
        expect(classes(sheet.headerRow)).toContain("bg-palette-soft");
        expect(header).toContain("data-[axis=cols]:bg-palette-soft");
        expect(classes(pivot.corner)).toContain("bg-palette-soft");
        // The type: text-sm, at contrast.
        for (const shared of ["text-sm", "text-palette-contrast"]) {
            expect(classes(pivot.table), shared).toContain(shared);
            expect(classes(sheet.root), shared).toContain(shared);
        }
        // The heights: nine steps a row, ten a column header (the grid's).
        expect(cell).toContain("h-9");
        expect(header).toContain("h-9");
        expect(header).toContain("data-[axis=cols]:h-10");
    });

    it("frames the table as Data Grid does (S4)", () => {
        const frame = classes(pivot.frame);
        for (const shared of [
            "rounded-lg",
            "border",
            "border-palette-line",
            "bg-palette-base",
        ]) {
            expect(frame, shared).toContain(shared);
            expect(classes(sheet.root), shared).toContain(shared);
        }
        expect(frame).toContain("overflow-auto");
    });

    it("hovers a row as Data Grid does, and draws totals bold on soft", () => {
        const row = classes(pivot.row);
        expect(row).toContain(
            "not-selected:hover:bg-[color-mix(in_oklab,var(--palette-soft)_50%,var(--palette-base))]",
        );
        expect(row).toContain("bg-palette-base");
        expect(classes(sheet.row)).toContain("bg-palette-base");
        expect(row).toContain("data-total:bg-palette-soft");
        for (const member of ["headerCell", "cell"] as const) {
            expect(classes(pivot[member])).toContain(
                "data-total:bg-palette-soft",
            );
            expect(classes(pivot[member])).toContain(
                "data-total:font-semibold",
            );
        }
        expect(classes(pivot.cell)).toContain("data-subtotal:font-medium");
        // Row headers stay opaque over the cells scrolling under them.
        expect(classes(pivot.headerCell)).toContain(
            "data-[axis=rows]:bg-inherit",
        );
    });

    it("rings a table stop inside it, the grid cell's focus", () => {
        for (const member of ["headerCell", "cell"] as const) {
            const own = classes(pivot[member]);
            expect(own).toContain("focus-visible:outline-2");
            expect(own).toContain("focus-visible:-outline-offset-2");
            expect(own).toContain("focus-visible:outline-palette-ring");
            // never outline-none: Tailwind 4 would hide the ring
            expect(own).not.toContain("outline-none");
        }
    });

    it("indents a compact row header by the tree's step, logically", () => {
        expect(classes(pivot.headerCell)).toContain(
            "data-[axis=rows]:ps-[calc(var(--pivot-depth,0)*var(--spacing)*4+var(--spacing)*3)]",
        );
        expect(
            classes(tree.row).some((c) =>
                c.includes("var(--tree-depth)*var(--spacing)*4"),
            ),
        ).toBe(true);
    });

    it("turns a group's chevron as the tree does (S4)", () => {
        const own = classes(pivot.toggle);
        const theirs = classes(tree.toggle);
        for (const [mine, tree] of [
            ["ltr:data-expanded:*:rotate-90", "ltr:data-expanded:rotate-90"],
            ["rtl:*:-scale-x-100", "rtl:-scale-x-100"],
            ["rtl:data-expanded:*:-rotate-90", "rtl:data-expanded:-rotate-90"],
            ["*:duration-150", "duration-150"],
        ] as const) {
            expect(own, mine).toContain(mine);
            expect(theirs, tree).toContain(tree);
        }
        // A leaf keeps the toggle's room.
        expect(classes(pivot.toggleSpace)).toContain("invisible");
        expect(classes(pivot.toggleSpace)).toContain("size-5");
        expect(own).toContain("size-5");
    });

    it("draws fields, values and the drag preview as chips (S4)", () => {
        const item = classes(chip.item);
        for (const member of ["field", "value", "dragPreview"] as const) {
            const own = classes(pivot[member]);
            for (const shared of [
                "rounded-pill",
                "bg-palette-soft",
                "text-xs",
                "font-medium",
                "text-palette-contrast",
                "focus-visible:outline-2",
            ]) {
                expect(own, `${member} ${shared}`).toContain(shared);
                expect(item, shared).toContain(shared);
            }
            expect(own, member).toContain("h-7");
        }
        // Dragged, a field dims as a source an overlay shows.
        expect(classes(pivot.field)).toContain("data-dragging:opacity-50");
        expect(classes(drag.placeholder)).toContain(
            "data-dnd-dragging:opacity-50",
        );
        // The grab cursor only where it drags: a field is a tab stop then.
        expect(classes(pivot.field)).toContain(
            "[&[tabindex]]:not-data-dragging:cursor-grab",
        );
    });

    it("draws a drop target with the libraries' drop outline (S4)", () => {
        const own = classes(pivot.area);
        for (const value of [
            "outline-2",
            "-outline-offset-2",
            "outline-dashed",
            "outline-palette-ring",
            "bg-palette-ring/15",
        ]) {
            expect(own, value).toContain(`data-drop-target:${value}`);
            expect(classes(query.rules), value).toContain(
                `data-drop-target:${value}`,
            );
            expect(classes(drag.droppable), value).toContain(
                `data-dnd-over:${value}`,
            );
        }
        // An area is the dashed `line` box of an empty drop area.
        for (const shared of [
            "border",
            "border-dashed",
            "border-palette-line",
        ]) {
            expect(own, shared).toContain(shared);
            expect(classes(query.empty), shared).toContain(shared);
        }
    });

    it("draws the drop line as the ring line, and Dockable's box where it covers (S4)", () => {
        const own = classes(pivot.dropIndicator);
        for (const shared of ["pointer-events-none", "z-10"]) {
            expect(own, shared).toContain(shared);
            expect(classes(tree.dropIndicator), shared).toContain(shared);
        }
        expect(own).toContain("bg-palette-ring");
        expect(own).toContain("data-[orientation=vertical]:w-0.5");
        expect(own).toContain("data-[orientation=horizontal]:h-0.5");
        for (const shared of [
            "border-2",
            "border-palette-ring",
            "bg-palette-ring/15",
        ]) {
            expect(own, shared).toContain(`not-data-orientation:${shared}`);
            expect(classes(dock.dropIndicator), shared).toContain(shared);
        }
    });

    it("styles every state attribute the package documents", () => {
        // ../pivot-table/site/docs/concepts/state-attributes.mdx. A field's
        // `data-filtered` is the filter button's `checked`; `data-focused`
        // is the DOM focus's ring; the position attributes name an element.
        const written = Object.values(pivot)
            .flatMap((member) => classes(member))
            .join(" ");
        for (const state of [
            "subtotal",
            "total",
            "expanded",
            "missing",
            "dragging",
            "drop-target",
            "\\[orientation=vertical\\]",
            "\\[orientation=horizontal\\]",
            "\\[axis=rows\\]",
            "\\[axis=cols\\]",
            "checked",
        ]) {
            expect(
                new RegExp(`data-${state}(?![\\w-])`).test(written),
                state,
            ).toBe(true);
        }
    });

    it("stacks the sticky parts: the head over the row headers, its corner over its cells", () => {
        expect(classes(pivot.head)).toContain("z-2");
        expect(classes(pivot.corner)).toContain("z-3");
        expect(classes(pivot.headerCell)).toContain("data-[axis=cols]:z-2");
        expect(classes(pivot.headerCell)).toContain("data-[axis=rows]:z-1");
        expect(classes(pivot.table)).toContain("border-separate");
        expect(classes(pivot.table)).toContain("border-spacing-0");
    });

    it("writes the inline axis logically (RTL)", () => {
        for (const [name, member] of Object.entries(pivot)) {
            expect(
                classes(member).filter((c) =>
                    /(?:^|:)-?(?:pl|pr|ml|mr|left|right|border-l|border-r|rounded-[lr]|text-left|text-right)(?:-|$)/.test(
                        c,
                    ),
                ),
                name,
            ).toEqual([]);
        }
    });
});

describe("pivot-table layer", () => {
    it("composes the registry's controls, never markup of its own", async () => {
        const sources = await Promise.all(
            (await layerSources()).map(async (file) => ({
                name: path.relative(LAYER, file),
                text: await readFile(file, "utf-8"),
            })),
        );
        const text = (name: string) =>
            sources.find((source) => source.name === name)?.text ?? "";
        for (const [file, imports] of Object.entries({
            "controls/toggle.tsx": ['"#/atoms/clickable"'],
            "controls/field-filter.tsx": [
                '"#/ui/popover"',
                '"#/ui/field"',
                '"#/atoms/fields"',
                '"#/ui/checkbox"',
                '"#/atoms/clickable"',
            ],
            "controls/value-menu.tsx": [
                '"#/ui/popover"',
                '"#/ui/select"',
                '"#/atoms/clickable"',
            ],
        })) {
            for (const entry of imports) {
                expect(text(file), `${file} ${entry}`).toContain(entry);
            }
            expect(text(file).replace(/^\s*\/\/.*$/gm, ""), file).not.toMatch(
                /<(?:input|select|button)\b/,
            );
        }
        // A data-slot only on the elements the layer renders itself: a
        // registry item keeps its own.
        for (const { name, text: source } of sources) {
            if (name === "parts.tsx" || name === "layout.tsx") continue;
            expect(source, name).not.toMatch(/data-slot=/);
        }
    });

    it("mirrors the package's parts, aliased, and re-exports no model API (S2, S3)", async () => {
        const parts = await readFile(path.join(LAYER, "parts.tsx"), "utf-8");
        expect(parts).toContain("PivotTable as PivotTablePrimitive");
        expect(parts).toContain(
            'from "@fragiola/pivot-table-react/drag-and-drop"',
        );
        expect(parts).toContain("DropIndicator as DropIndicatorPrimitive");
        expect(parts).toContain("DragPreview as DragPreviewPrimitive");
        for (const part of [
            "Root",
            "Areas",
            "Area",
            "Field",
            "Value",
            "Table",
            "Head",
            "Row",
            "Corner",
            "HeaderCell",
            "Body",
            "Cell",
        ]) {
            expect(parts).toContain(`<PivotTablePrimitive.${part}`);
        }
        for (const part of ["Cols", "Rows"]) {
            expect(parts).toContain(
                `const ${part} = PivotTablePrimitive.${part};`,
            );
        }
        const namespace = await readFile(
            path.join(REGISTRY, "ui/pivot-table.tsx"),
            "utf-8",
        );
        expect(namespace).not.toMatch(
            /^import[^;]*from "@fragiola\/pivot-table-react/m,
        );
        expect(namespace).not.toMatch(/^export (?!const PivotTable = )/m);
        expect(
            namespace
                .match(/export const PivotTable = \{([\s\S]*?)\};/)?.[1]
                ?.match(/\w+/g),
        ).toEqual([
            "Template",
            "Root",
            "Areas",
            "Area",
            "Field",
            "Value",
            "Table",
            "Head",
            "Cols",
            "Rows",
            "Row",
            "Corner",
            "HeaderCell",
            "Body",
            "Cell",
            "DropIndicator",
            "DragPreview",
            "Frame",
            "Zone",
            "AreaLabel",
            "AreaEmpty",
            "FieldLabel",
            "HeaderLabel",
            "Toggle",
            "FieldFilter",
            "ValueMenu",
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
        expect(code).toMatch(/className=\{className\}/);
        // Its own props stay under the ceiling of 7, flat: the rest is the
        // Root's, forwarded. Its own are the four it declares beside the
        // Root's records, defaultConfig and onConfigChange.
        const own =
            code.match(/"aria-label"\n> & \{([\s\S]*?)\n\};/)?.[1] ?? "";
        const props = own.match(/^\s+[\w"-]+\??:/gm) ?? [];
        expect(props.length).toBe(3);
        expect(code).not.toMatch(/\w+Props\??:/);
    });
});
