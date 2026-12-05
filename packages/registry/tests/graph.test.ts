import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { Flow as FlowPrimitive } from "@fragiola/flow-react";
import * as minimapEntry from "@fragiola/flow-react/minimap";
import * as resizeEntry from "@fragiola/flow-react/resize";
import { describe, expect, it } from "vitest";
import { foundation } from "../registry/families/foundation";
import { graph } from "../registry/families/graph";
import { handle } from "../registry/families/handle";
import { layer } from "../registry/families/layer";
import { sheet } from "../registry/families/sheet";
import { tile } from "../registry/families/tile";

// ─── The graph family ───────────────────────────────────────────────────────
// ui/flow dresses Flow's headless parts with `graph`. A class that does not
// exist is caught by the compile guard; what is caught here is a class that
// exists and is wrong for a node editor — geometry the engine owns, a
// transition that would make a dragged node lag, a palette that would
// swallow a swap, a literal colour an SVG part would keep in both themes, a
// value that drifts from the family it was taken from, a part that stops
// mirroring the package.

const classes = (member: () => string) => member().split(/\s+/).filter(Boolean);

const REGISTRY = path.resolve(import.meta.dirname, "../registry");
const LAYER = path.join(REGISTRY, "ui/flow");

async function layerSources(dir = LAYER): Promise<string[]> {
    const files: string[] = [];
    for (const entry of await readdir(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) files.push(...(await layerSources(full)));
        else files.push(full);
    }
    return files;
}

const declared = (c: string) => /^palette-/.test(c.split(":").pop() ?? "");

describe("graph family", () => {
    it("has zero variants — variation is a named member", () => {
        for (const [name, member] of Object.entries(graph)) {
            const variants = (member as { variants?: object }).variants ?? {};
            expect(Object.keys(variants), name).toEqual([]);
        }
    });

    it("declares palettes only on what floats and the refused connection", () => {
        // The controls, a toolbar, a panel and the minimap float on the
        // raised tier; a refused connection is danger. Everything else —
        // the nodes too — paints from the palette in scope, so a palette
        // class on the root re-tints the canvas and the selection.
        const expected: Record<string, string[]> = {
            controls: ["palette-raised"],
            toolbar: ["palette-raised"],
            panel: ["palette-raised"],
            minimap: ["palette-raised"],
            refused: ["palette-danger"],
        };
        for (const [name, member] of Object.entries(graph)) {
            expect(classes(member).filter(declared), name).toEqual(
                expected[name] ?? [],
            );
        }
        // A palette is not a utility: behind a variant it compiles nothing.
        for (const member of Object.values(graph)) {
            expect(
                classes(member).filter((c) => declared(c) && c.includes(":")),
            ).toEqual([]);
        }
    });

    it("adds the refused member from the parts' state, last", async () => {
        const parts = await readFile(path.join(LAYER, "parts.tsx"), "utf-8");
        expect(parts).toMatch(
            /: className,\s*state\.invalid && graph\.refused\(\),\s*\)/,
        );
        expect(parts).toMatch(/withRefused<HandleState>\(graph\.port\(\)/);
        expect(parts).toMatch(
            /withRefused<ConnectionLineState>\(\s*graph\.connectionLine\(\)/,
        );
    });

    it("colours the SVG parts from palette roles, never a literal colour", async () => {
        // Edges, the connection line, the background, the anchors and the
        // minimap follow both themes and a palette swap only through roles.
        for (const name of [
            "background",
            "edgePath",
            "connectionLine",
            "reconnectAnchor",
            "minimapNode",
            "minimapMask",
        ] as const) {
            const paints = classes(graph[name]).filter((c) =>
                /(?:^|:)(?:stroke|fill|text)-(?!\[(?:\d|stroke)|\d)/.test(c),
            );
            expect(paints.length, name).toBeGreaterThan(0);
            for (const c of paints) {
                expect(c, name).toMatch(
                    /(?:stroke|fill|text)-(?:palette-|transparent|none|\[color-mix\(in_oklch,var\(--palette-)/,
                );
            }
        }
        // No hex, rgb or named colour anywhere in the layer or the family.
        const sources = [
            ...(await layerSources()),
            path.join(REGISTRY, "families/graph.ts"),
        ];
        for (const file of sources) {
            const code = (await readFile(file, "utf-8")).replace(
                /^\s*\/\/.*$/gm,
                "",
            );
            expect(code, file).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
            expect(code, file).not.toMatch(/\brgba?\(|\bhsla?\(/);
        }
    });

    it("styles every state attribute the package documents", () => {
        // ../flow/site/docs/concepts/state-attributes.mdx. `data-flow-id`
        // and `data-level` are names, `data-measured` and `data-hidden` the
        // engine's (a hidden node is not rendered), `data-interactive` and
        // `data-connectable-start/end` a permission the cursor reads from
        // `data-connectable`, `data-end` an anchor's end, alike at both.
        const written = Object.values(graph)
            .flatMap((member) => classes(member))
            .join(" ");
        for (const state of [
            "selected",
            "dragging",
            "resizing",
            "panning",
            "connecting",
            "selecting",
            "connectable",
            "valid",
            "invalid",
            "animated",
            "reconnecting",
            "position",
            "variant",
            "direction",
        ]) {
            expect(
                new RegExp(`data-${state}(?![\\w-])|data-\\[${state}[=*]`).test(
                    written,
                ),
                state,
            ).toBe(true);
        }
        // The control buttons' `data-disabled` is Clickable's disabled look,
        // from the `disabled` the package sets.
    });

    it("sets no geometry on the parts the engine places", () => {
        // Position, transform and z-index are the engine's inline style on
        // a node, a handle, an edge label, a toolbar, the boxes; these
        // classes would do nothing, or fight it. A pseudo-element is the
        // member's own, and a part's size is its own when the package asks
        // for one (a handle's, a resize handle's thickness).
        const structural =
            /^(?:[\w-]+:)*(?:absolute|relative|fixed|sticky|inset-|top-|bottom-|start-|end-|left-|right-|translate-|transform|z-|box-)/;
        for (const name of [
            "node",
            "group",
            "port",
            "edgeLabel",
            "selectionBox",
            "nodesSelection",
            "resizeHandle",
        ] as const) {
            expect(
                classes(graph[name]).filter(
                    (c) => structural.test(c) && !/(?:after|before):/.test(c),
                ),
                name,
            ).toEqual([]);
        }
        // A toolbar is placed by the engine too; its z-index only lifts it
        // over the viewport.
        expect(
            classes(graph.toolbar).filter(
                (c) => structural.test(c) && c !== "z-10",
            ),
        ).toEqual([]);
    });

    it("never transitions what the engine moves", () => {
        // A dragged or resized node and the view are drawn at the pointer
        // every frame: only colours and shadows ease.
        for (const [name, member] of Object.entries(graph)) {
            for (const c of classes(member)) {
                if (!/(?:^|:)transition/.test(c)) continue;
                expect(c, name).not.toMatch(
                    /transition(?:-all)?$|transform|translate|width|height|inset/,
                );
            }
        }
    });

    it("draws a node as Grid Layout's card, in the canvas's palette (S4)", () => {
        const node = classes(graph.node);
        for (const c of classes(foundation.raised)) {
            expect(classes(tile.item), c).toContain(c);
            if (c === "palette-raised") expect(node).not.toContain(c);
            else expect(node, c).toContain(c);
        }
        // Lifted while held, as a tile; the standalone focus ring.
        expect(node).toContain("data-dragging:shadow-lg");
        expect(classes(tile.item)).toContain("data-dragging:shadow-lg");
        for (const c of classes(foundation.focus)) {
            expect(node, c).toContain(c);
        }
        // Selected is the ring (visual-language: "on" is `ring`).
        expect(node).toContain("data-selected:border-palette-ring");
        expect(node).toContain("data-selected:ring-palette-ring");
    });

    it("frames the canvas as Data Grid does, and floats its panels as layer.panel (S4)", () => {
        const root = classes(graph.root);
        for (const c of classes(foundation.panel)) {
            expect(root, c).toContain(c);
            expect(classes(sheet.root), c).toContain(c);
        }
        // What floats over the canvas shares layer.panel's values, with the
        // card's light shadow.
        const panelValues = classes(layer.panel).filter((c) =>
            [
                "palette-raised",
                "rounded-lg",
                "border",
                "border-palette-line",
                "bg-palette-base",
            ].includes(c),
        );
        expect(panelValues.length).toBe(5);
        for (const name of [
            "minimap",
            "controls",
            "toolbar",
            "panel",
        ] as const) {
            for (const c of panelValues) {
                expect(classes(graph[name]), `${name} ${c}`).toContain(c);
            }
            expect(classes(graph[name]), name).toContain("shadow-sm");
        }
    });

    it("marks a resize corner with the handle family's mark (S4)", () => {
        expect(graph.resizeMark).toBe(handle.edgeMark);
        expect(graph.resizeMark).toBe(tile.resizeMark);
        // `group/handle`, which the mark reads.
        expect(classes(graph.resizeHandle)).toContain("group/handle");
        const cursors = classes(graph.resizeHandle).filter((c) =>
            c.includes("cursor-"),
        );
        expect(cursors).toContain("data-[position=left]:cursor-ew-resize");
        expect(cursors).toContain("data-[position=top]:cursor-ns-resize");
    });

    it("places the panels over the canvas on logical sides (RTL)", () => {
        for (const name of ["controls", "panel", "minimap"] as const) {
            const inline = classes(graph[name]).filter((c) =>
                /^(?:[\w-]+:)*(?:left|right|ml|mr|pl|pr|border-l|border-r|rounded-l|rounded-r)-/.test(
                    c,
                ),
            );
            expect(inline, name).toEqual([]);
        }
        expect(classes(graph.controls)).toContain("start-3");
        expect(classes(graph.minimap)).toContain("end-3");
    });

    it("composes the registry's Clickable and Button Group for the controls", async () => {
        const controls = await readFile(
            path.join(LAYER, "controls.tsx"),
            "utf-8",
        );
        expect(controls).toContain('from "#/atoms/clickable"');
        expect(controls).toContain('from "#/ui/button-group"');
        expect(controls).toMatch(/<Clickable\.Button\s+variant="icon"/);
        expect(controls).toMatch(/<ButtonGroup\.Root orientation="vertical"/);
    });
});

describe("the flow layer", () => {
    it("mirrors the package's core parts one-to-one, aliased (S3)", async () => {
        const parts = await readFile(path.join(LAYER, "parts.tsx"), "utf-8");
        const controls = await readFile(
            path.join(LAYER, "controls.tsx"),
            "utf-8",
        );
        expect(parts).toContain("Flow as FlowPrimitive");
        for (const part of Object.keys(FlowPrimitive)) {
            expect(`${parts}\n${controls}`, part).toContain(
                `<FlowPrimitive.${part}`,
            );
        }
        const namespace = await readFile(
            path.join(REGISTRY, "ui/flow.tsx"),
            "utf-8",
        );
        const members =
            namespace
                .match(/export const Flow = \{([\s\S]*?)\};/)?.[1]
                ?.match(/\w+/g) ?? [];
        for (const part of Object.keys(FlowPrimitive)) {
            expect(members, part).toContain(part);
        }
    });

    it("styles the feature entries' parts from their own entries (tree-shaking)", async () => {
        const minimap = await readFile(
            path.join(LAYER, "features/minimap.tsx"),
            "utf-8",
        );
        const resize = await readFile(
            path.join(LAYER, "features/resize.tsx"),
            "utf-8",
        );
        const parts = Object.keys(minimapEntry).filter((name) =>
            /^[A-Z][a-z]/.test(name),
        );
        expect(parts.sort()).toEqual(["MiniMap", "MiniMapMask", "MiniMapNode"]);
        for (const part of parts) {
            expect(minimap).toContain(`<${part}Primitive`);
        }
        const resizeParts = Object.keys(resizeEntry).filter((name) =>
            /^[A-Z][a-z]/.test(name),
        );
        expect(resizeParts.sort()).toEqual(["NodeResizer", "ResizeHandle"]);
        for (const part of resizeParts) {
            expect(resize).toContain(`<${part}Primitive`);
        }
        // Each piece imports its own entry, and the core parts no feature.
        expect(minimap).not.toMatch(/@fragiola\/flow-react\/(?!minimap")/);
        expect(resize).not.toMatch(/@fragiola\/flow-react\/(?!resize")/);
        for (const file of ["parts.tsx", "controls.tsx", "layout.tsx"]) {
            const source = await readFile(path.join(LAYER, file), "utf-8");
            expect(source, file).not.toMatch(/@fragiola\/flow-react\//);
        }
    });

    it("re-exports no model API (S2)", async () => {
        const namespace = await readFile(
            path.join(REGISTRY, "ui/flow.tsx"),
            "utf-8",
        );
        expect(namespace).not.toMatch(
            /^import[^;]*from "@fragiola\/flow-react/m,
        );
        expect(namespace).not.toMatch(/^export (?!const Flow = )/m);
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
        // Its own props stay under the ceiling of 7, flat: the five it
        // declares beside the Root's defaultNodes and defaultEdges.
        const own =
            code.match(/"aria-label">\s*& \{([\s\S]*?)\n\};/)?.[1] ?? "";
        const props = own.match(/^\s+[\w"-]+\??:/gm) ?? [];
        expect(props.length).toBe(5);
        expect(code).not.toMatch(/\w+Props\??:/);
    });
});
