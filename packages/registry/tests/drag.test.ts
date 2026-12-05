import { readFile } from "node:fs/promises";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { dock } from "../registry/families/dock";
import { drag } from "../registry/families/drag";
import { foundation } from "../registry/families/foundation";
import { tile } from "../registry/families/tile";
import { tree } from "../registry/families/tree";

// ─── The drag family ────────────────────────────────────────────────────────
// ui/dnd dresses DnD's headless wrappers with `drag`. A class that does not
// exist is caught by the compile guard; what is caught here is a class that
// exists and is wrong for drag and drop — geometry the core owns, a
// `translate` transition that would make a held source lag or a drop
// animate, a palette that would swallow a swap, a body on an element the
// app owns, a value that drifts from the family it was taken from.

const classes = (member: () => string) => member().split(/\s+/).filter(Boolean);

const REGISTRY = path.resolve(import.meta.dirname, "../registry");

const SOURCES = ["draggable", "sortable", "swappable"] as const;

describe("drag family", () => {
    it("has zero variants — variation is a named member", () => {
        for (const [name, member] of Object.entries(drag)) {
            const variants = (member as { variants?: object }).variants ?? {};
            expect(Object.keys(variants), name).toEqual([]);
        }
    });

    it("declares palettes only on the overlay and the refused drop", () => {
        // The overlay is portalled into the body, out of the app's palette
        // scope: a card on the overlay tier brings its own. The item is a
        // raised card. Everything else paints from the palette in scope.
        const expected: Record<string, string[]> = {
            overlay: ["palette-raised"],
            item: ["palette-raised"],
            refused: ["palette-danger"],
        };
        const declared = (c: string) =>
            /^palette-/.test(c.split(":").pop() ?? "");
        for (const [name, member] of Object.entries(drag)) {
            expect(classes(member).filter(declared), name).toEqual(
                expected[name] ?? [],
            );
        }
        // A palette is not a utility: behind a variant it compiles nothing.
        for (const member of Object.values(drag)) {
            expect(
                classes(member).filter((c) => declared(c) && c.includes(":")),
            ).toEqual([]);
        }
    });

    it("leaves the wrapped element its own data-slot", async () => {
        // A wrapper renders no element: a data-slot it passed on would
        // replace the element's own (a Button's, an Item's), which other
        // code reads. Only the elements a part renders itself carry one.
        const parts = await readFile(
            path.join(REGISTRY, "ui/dnd/parts.tsx"),
            "utf-8",
        );
        expect(parts.match(/data-slot="[\w-]+"/g)).toEqual([
            'data-slot="dnd-drag-handle"',
            'data-slot="dnd-drag-overlay"',
            'data-slot="dnd-list"',
            'data-slot="dnd-item"',
        ]);
    });

    it("adds the refused member from Droppable's state, last", async () => {
        const parts = await readFile(
            path.join(REGISTRY, "ui/dnd/parts.tsx"),
            "utf-8",
        );
        // Last: a palette class the consumer gives never swallows it.
        expect(parts).toMatch(
            /className,\s*state\.refused && drag\.refused\(\),\s*\)/,
        );
    });

    it("styles every state attribute the package documents", () => {
        // ../dnd/site/docs/concepts/state-attributes.mdx. `data-dnd-part`
        // and `data-dnd-id` name an element, they are not a look.
        const written = Object.values(drag)
            .flatMap((member) => classes(member))
            .join(" ");
        for (const state of [
            "dragging",
            "disabled",
            "handle",
            "active",
            "over",
            "refused",
            "sorting",
            "swap-target",
        ]) {
            expect(
                new RegExp(`data-dnd-${state}(?![\\w-])`).test(written),
                state,
            ).toBe(true);
        }
    });

    it("sets no geometry on the elements the core moves or places", () => {
        // The core moves a source and a sort's or a swap's neighbours with
        // `translate`, and places the overlay (`fixed`, its box): these
        // classes would do nothing, or fight it. The stacking is the app's
        // (the package's styling guide), so `z-*` is allowed, and a held
        // source's `relative`, which gives the `z-*` a stacking context.
        const structural =
            /^(?:[\w-]+:)*(?:absolute|relative|fixed|sticky|inset-|top-|bottom-|start-|end-|left-|right-|w-|h-|size-|min-[wh]-|max-[wh]-|translate-|transform|box-|pointer-events-)/;
        for (const name of [...SOURCES, "droppable", "overlay"] as const) {
            expect(
                classes(drag[name]).filter(
                    (c) =>
                        structural.test(c) &&
                        c !== "data-dnd-dragging:relative",
                ),
                name,
            ).toEqual([]);
        }
    });

    it("never gives the app's element a body", () => {
        // A wrapper wraps any element: a member adds what dragging means,
        // never a fill, a border or a padding at rest.
        const body = /^(?:bg-|border|p[xysetb]?-|rounded|shadow-(?!lg))/;
        for (const name of [
            ...SOURCES,
            "droppable",
            "sortableGroup",
        ] as const) {
            expect(
                classes(drag[name]).filter((c) => body.test(c)),
                name,
            ).toEqual([]);
        }
    });

    it("never transitions translate while a source follows the pointer", () => {
        // The core writes `translate` every frame of a drag. A draggable
        // glides home at rest; a sort's neighbours glide only while their
        // group sorts (the core removes `data-dnd-sorting` in the frame of
        // the drop, so the drop never animates); a swap's target only while
        // it is the target.
        const translating = (name: (typeof SOURCES)[number]) =>
            classes(drag[name]).filter((c) =>
                /transition-\[[^\]]*translate/.test(c),
            );
        expect(translating("draggable")).toEqual([
            "not-data-dnd-dragging:transition-[translate,scale,box-shadow,opacity]",
        ]);
        expect(translating("sortable")).toEqual([
            "data-dnd-sorting:not-data-dnd-dragging:transition-[translate,scale,box-shadow,opacity]",
        ]);
        expect(translating("swappable")).toEqual([
            "data-dnd-swap-target:transition-[translate,scale,box-shadow,opacity]",
        ]);
        // A lift composes with `translate`: `scale`, never a translate.
        for (const name of SOURCES) {
            expect(classes(drag[name]), name).toContain(
                "data-dnd-dragging:scale-102",
            );
        }
    });

    it("lifts a held source as Grid Layout lifts a held card (S4)", () => {
        for (const name of SOURCES) {
            const own = classes(drag[name]);
            for (const [mine, theirs] of [
                ["data-dnd-dragging:shadow-lg", "data-dragging:shadow-lg"],
                ["data-dnd-dragging:scale-102", "data-dragging:scale-102"],
                [
                    "data-dnd-dragging:cursor-grabbing",
                    "data-dragging:cursor-grabbing",
                ],
            ]) {
                expect(own, `${name} ${mine}`).toContain(mine);
                expect(classes(tile.item), theirs).toContain(theirs);
            }
            // The grab cursor only without a drag handle, never two
            // variants fighting over it.
            expect(own.filter((c) => c.includes("cursor-grab"))).toEqual([
                "not-data-dnd-disabled:not-data-dnd-dragging:not-has-data-dnd-handle:cursor-grab",
                "data-dnd-dragging:cursor-grabbing",
            ]);
        }
    });

    it("turns a source an overlay shows into its own placeholder", async () => {
        // cn lets the placeholder's values win over the lift.
        const { cn } = await import("../registry/lib/cn");
        for (const name of SOURCES) {
            const merged = cn(drag[name](), drag.placeholder())
                .split(/\s+/)
                .filter((c) => c.startsWith("data-dnd-dragging:"));
            for (const lift of ["shadow-lg", "scale-102", "z-10"]) {
                expect(merged, `${name} ${lift}`).not.toContain(
                    `data-dnd-dragging:${lift}`,
                );
            }
            expect(merged).toContain("data-dnd-dragging:opacity-50");
        }
        const parts = await readFile(
            path.join(REGISTRY, "ui/dnd/parts.tsx"),
            "utf-8",
        );
        expect(
            parts.match(/sourceClass\(drag\.\w+\(\), props\.translate\)/g),
        ).toHaveLength(3);
    });

    it("draws the drag handle with Grid Layout's handle values (S4)", () => {
        // A grip button: tile.dragHandle's size, radius, secondary text,
        // icon size and lit state, in the package's vocabulary.
        const own = classes(drag.handle);
        const theirs = classes(tile.dragHandle);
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
            expect(theirs, shared).toContain(shared);
        }
        for (const lit of ["bg-palette-soft", "text-palette-contrast"]) {
            expect(own).toContain(`data-dnd-dragging:${lit}`);
            expect(theirs).toContain(`data-dragging:${lit}`);
            expect(own).toContain(`not-data-dnd-disabled:hover:${lit}`);
        }
        expect(own).toContain("data-dnd-disabled:opacity-50");
    });

    it("draws a drop target with the libraries' drop outline (S4)", () => {
        // dock.dropIndicator's and Grid Layout's placeholder's 2px `ring`
        // stroke over a `ring/15` fill, dashed as the placeholder; an
        // outline inside the edge, so the target's geometry never moves.
        const own = classes(drag.droppable);
        const indicator = classes(dock.dropIndicator);
        const placeholder = classes(tile.placeholder);
        for (const state of ["over", "refused"]) {
            for (const [mine, theirs] of [
                ["outline-2", "border-2"],
                ["outline-palette-ring", "border-palette-ring"],
                ["outline-dashed", "border-dashed"],
                ["bg-palette-ring/15", "bg-palette-ring/15"],
            ]) {
                expect(own, `${state} ${mine}`).toContain(
                    `data-dnd-${state}:${mine}`,
                );
                expect(placeholder, theirs).toContain(theirs);
            }
            expect(own).toContain(`data-dnd-${state}:-outline-offset-2`);
        }
        for (const shared of [
            "border-2",
            "border-palette-ring",
            "bg-palette-ring/15",
        ]) {
            expect(indicator, shared).toContain(shared);
        }
        expect(own).toContain("data-dnd-active:outline-palette-ring/50");
        // The tree's drop indicator is the same `ring`.
        expect(classes(tree.dropIndicator)).toContain("border-palette-ring");
        // A swap's target and an empty list speak the same outline.
        expect(classes(drag.swappable)).toContain(
            "data-dnd-swap-target:outline-dashed",
        );
        expect(classes(drag.sortableGroup)).toContain("empty:outline-dashed");
        expect(classes(drag.sortableGroup)).toContain(
            "data-dnd-sorting:empty:outline-palette-ring",
        );
    });

    it("draws the overlay as Grid Layout's drag preview, on the overlay tier (S4)", () => {
        const own = classes(drag.overlay);
        for (const shared of classes(foundation.overlay)) {
            expect(own, shared).toContain(shared);
        }
        for (const shared of [
            "palette-raised",
            "rounded-lg",
            "border-palette-line",
            "shadow-lg",
            "text-sm",
            "font-medium",
        ]) {
            expect(classes(tile.dragPreview), shared).toContain(shared);
        }
    });

    it("dims a disabled source with foundation.disabled's values", () => {
        const values = classes(foundation.disabled)
            .filter((c) => c.startsWith("data-disabled:"))
            .map((c) => c.replace("data-disabled:", ""));
        expect(values.sort()).toEqual(["cursor-not-allowed", "opacity-50"]);
        for (const name of SOURCES) {
            for (const value of values) {
                expect(classes(drag[name]), name).toContain(
                    `data-dnd-disabled:${value}`,
                );
            }
        }
    });

    it("keeps the focus ring every registry part draws", () => {
        for (const name of [...SOURCES, "handle"] as const) {
            const own = classes(drag[name]);
            expect(own, name).toContain("focus-visible:outline-2");
            expect(own, name).toContain("focus-visible:outline-palette-ring");
            expect(own, name).not.toContain("outline-none");
        }
    });

    it("writes the inline axis logically (RTL)", () => {
        for (const [name, member] of Object.entries(drag)) {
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

    it("imports each part from its own entry and re-exports no model API", async () => {
        const parts = await readFile(
            path.join(REGISTRY, "ui/dnd/parts.tsx"),
            "utf-8",
        );
        for (const entry of [
            "draggable",
            "droppable",
            "sortable",
            "swappable",
        ]) {
            expect(parts).toContain(`from "@fragiola/dnd-react/${entry}"`);
        }
        // The aliased namespace (S3): the package's parts as *Primitive.
        for (const part of [
            "Draggable",
            "Droppable",
            "Sortable",
            "SortableGroup",
            "Swappable",
            "DragHandle",
            "DragOverlay",
        ]) {
            expect(parts).toContain(`${part} as ${part}Primitive`);
        }
        const namespace = await readFile(
            path.join(REGISTRY, "ui/dnd.tsx"),
            "utf-8",
        );
        expect(namespace).not.toMatch(
            /^import[^;]*from "@fragiola\/dnd-react/m,
        );
        expect(
            namespace
                .match(/export const Dnd = \{([\s\S]*?)\};/)?.[1]
                ?.match(/\w+/g),
        ).toEqual([
            "Template",
            "Draggable",
            "Droppable",
            "Sortable",
            "SortableGroup",
            "Swappable",
            "DragHandle",
            "DragOverlay",
            "List",
            "Item",
        ]);
    });
    it("leaves Template.Simple with no style of its own", async () => {
        // The template rules: nothing beyond the parts — no tv(), no class
        // literal, no family member. The one className goes to the List.
        const source = await readFile(
            path.join(REGISTRY, "ui/dnd/templates/simple.tsx"),
            "utf-8",
        );
        const code = source.replace(/^\s*\/\/.*$/gm, "");
        expect(code).not.toMatch(/\btv\(/);
        expect(code).not.toMatch(/className="/);
        expect(code).not.toMatch(/#\/families\//);
        expect(code.match(/className=\{/g)).toEqual(["className={"]);
        expect(code).toMatch(/<List role="list" className=\{className\}>/);
        // Its own props stay under the ceiling of 7, flat: the rest is the
        // group's, forwarded.
        const own = code.match(/> & \{([\s\S]*?)\n\} & \{/)?.[1] ?? "";
        const props = own.match(/^\s+[\w"-]+\??:/gm) ?? [];
        expect(props.length).toBe(7);
        expect(code).not.toMatch(/\w+Props\??:/);
    });
});
