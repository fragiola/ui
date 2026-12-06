import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { Calendar as CalendarPrimitive } from "@fragiola/calendar-react";
import * as constraintsEntry from "@fragiola/calendar-react/constraints";
import * as dragAndDropEntry from "@fragiola/calendar-react/drag-and-drop";
import * as eventSourcesEntry from "@fragiola/calendar-react/event-sources";
import * as externalDropEntry from "@fragiola/calendar-react/external-drop";
import * as nowIndicatorEntry from "@fragiola/calendar-react/now-indicator";
import * as recurrenceEntry from "@fragiola/calendar-react/recurrence";
import * as resizeEntry from "@fragiola/calendar-react/resize";
import * as selectionEntry from "@fragiola/calendar-react/selection";
import { describe, expect, it } from "vitest";
import { calendar } from "../registry/families/calendar";
import { chip } from "../registry/families/chip";
import { foundation } from "../registry/families/foundation";
import { schedule } from "../registry/families/schedule";
import { sheet } from "../registry/families/sheet";
import { tile } from "../registry/families/tile";

// ─── The schedule family ────────────────────────────────────────────────────
// ui/event-calendar dresses the calendar's headless parts with `schedule`. A
// class that does not exist is caught by the compile guard; what is caught
// here is a class that exists and is wrong for an event calendar — geometry
// the package owns, a transition that would make a dragged event lag, a
// palette that would swallow a swap, a literal colour, a value that drifts
// from the family it was taken from, a part that stops mirroring the
// package, a feature entry imported where it is not styled.

const classes = (member: () => string) => member().split(/\s+/).filter(Boolean);

const REGISTRY = path.resolve(import.meta.dirname, "../registry");
const LAYER = path.join(REGISTRY, "ui/event-calendar");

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

describe("schedule family", () => {
    it("has zero variants — variation is a named member", () => {
        for (const [name, member] of Object.entries(schedule)) {
            const variants = (member as { variants?: object }).variants ?? {};
            expect(Object.keys(variants), name).toEqual([]);
        }
    });

    it("declares a palette only on the now indicator", () => {
        // Everything else paints from the palette in scope, so a palette
        // class on the root re-tints the rules, the selection, the focus and
        // every event the app gives no palette of its own.
        for (const [name, member] of Object.entries(schedule)) {
            expect(classes(member).filter(declared), name).toEqual(
                name === "nowIndicator" ? ["palette-danger"] : [],
            );
        }
        // A palette is not a utility: behind a variant it compiles nothing.
        for (const member of Object.values(schedule)) {
            expect(
                classes(member).filter((c) => declared(c) && c.includes(":")),
            ).toEqual([]);
        }
    });

    it("adds no colour of its own: roles only, no literal in the layer", async () => {
        const paints = Object.values(schedule)
            .flatMap((member) => classes(member))
            .filter((c) =>
                /(?:^|:)(?:bg|text|border(?:-[a-z])?|ring|outline|fill|stroke|shadow)-(?:white|black|(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d)/.test(
                    c,
                ),
            );
        expect(paints).toEqual([]);
        const sources = [
            ...(await layerSources()),
            path.join(REGISTRY, "families/schedule.ts"),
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
        // ../calendar/site/docs/concepts/state-attributes.mdx. `data-past`
        // and `data-weekend` are left to the app (a quiet grid), `data-focused`
        // is the roving focus the focus ring already shows, `data-all-day` an
        // event's kind that looks the same in its row.
        const written = Object.values(schedule)
            .flatMap((member) => classes(member))
            .join(" ");
        for (const state of [
            "today",
            "outside",
            "disabled",
            "selected",
            "dragging",
            "grabbed",
            "resizing",
            "business-hours",
            "continues-before",
            "continues-after",
            "edge",
            "time",
        ]) {
            expect(
                new RegExp(
                    `data-${state}(?![\\w-])|data-\\[${state}[=$*]`,
                ).test(written),
                state,
            ).toBe(true);
        }
        // Selected through the foundation's `selected` variant; today's
        // number through the DayNumber's `data-active` (`current`).
        expect(classes(schedule.day)).toEqual(
            expect.arrayContaining(classes(foundation.selected)),
        );
    });

    it("sets no geometry on what the package places", () => {
        // An event's place, the selection's and the drag preview's (laid out
        // as an event), the now indicator's `top` and the business hours'
        // `top` and `height` are the package's inline style; these classes
        // would do nothing, or fight it. The two bands get their inline
        // extent (`inset-x-0`), which the package leaves to the app. A
        // pseudo-element is the member's own.
        const structural =
            /^(?:[\w-]+:)*(?:absolute|relative|fixed|sticky|inset-|top-|bottom-|start-|end-|left-|right-|translate-|transform|w-|h-|size-|z-)/;
        for (const name of [
            "segment",
            "timeEvent",
            "listEvent",
            "selection",
            "dragPreview",
            "nowIndicator",
            "businessHours",
        ] as const) {
            expect(
                classes(schedule[name]).filter(
                    (c) =>
                        structural.test(c) &&
                        !/(?:after|before):/.test(c) &&
                        !["inset-x-0", "h-0", "z-2"].includes(c),
                ),
                name,
            ).toEqual([]);
        }
    });

    it("never transitions what the package moves", () => {
        // A dragged, resized or selected range is drawn at the pointer: only
        // colours, shadows and opacity ease.
        for (const [name, member] of Object.entries(schedule)) {
            for (const c of classes(member)) {
                if (!/(?:^|:)transition/.test(c)) continue;
                expect(c, name).not.toMatch(
                    /transition(?:-all)?$|transform|translate|width|height|inset|top/,
                );
            }
        }
    });

    it("sets the package's geometry from the spacing scale (density)", () => {
        expect(classes(schedule.root)).toContain(
            "[--calendar-lane-size:--spacing(5)]",
        );
        expect(classes(schedule.dayGrid)).toContain(
            "[--calendar-day-gap:calc(--spacing(2)+1px)]",
        );
        expect(classes(schedule.timeGrid)).toContain(
            "[--calendar-row-inset:--spacing(14)]",
        );
        // A day's padding is the gap's two steps, its rule the pixel.
        expect(classes(schedule.day)).toEqual(
            expect.arrayContaining(["p-1", "border-s"]),
        );
    });

    it("shares the date picker's day states (S4)", () => {
        // Today's number is `current` at the cell's control radius; a day
        // outside `validRange` is `disabled`, as the date grid's item.
        for (const c of classes(foundation.current)) {
            expect(classes(schedule.dayNumber), c).toContain(c);
            expect(classes(calendar.item), c).toContain(c);
        }
        expect(classes(schedule.dayNumber)).toContain("rounded-md");
        expect(classes(calendar.item)).toContain("rounded-md");
        for (const c of classes(foundation.disabled)) {
            expect(classes(schedule.day), c).toContain(c);
            expect(classes(calendar.item), c).toContain(c);
        }
    });

    it("rules and frames the grids as Data Grid does (S4)", () => {
        for (const name of ["dayGrid", "timeGrid", "list"] as const) {
            for (const c of classes(foundation.panel)) {
                expect(classes(schedule[name]), `${name} ${c}`).toContain(c);
            }
        }
        for (const c of ["rounded-lg", "border", "border-palette-line"]) {
            expect(classes(sheet.root), c).toContain(c);
        }
        // The header row: sheet's `soft` header, a `line` rule below.
        expect(classes(sheet.header)).toContain("bg-palette-soft");
        expect(classes(schedule.columnHeaders)).toEqual(
            expect.arrayContaining([
                "bg-palette-soft",
                "border-b",
                "border-palette-line",
            ]),
        );
        // A slot's hover is a grid row's: half of `soft`, never selected.
        for (const c of classes(foundation.hoverRow)) {
            expect(classes(schedule.slot), c).toContain(c);
            expect(classes(sheet.row), c).toContain(c);
        }
    });

    it("draws an event as a chip's soft badge, and its landing place as Grid Layout's (S4)", () => {
        for (const c of ["bg-palette-soft", "text-xs"]) {
            expect(classes(chip.item), c).toContain(c);
            expect(classes(schedule.segment), c).toContain(c);
            expect(classes(schedule.timeEvent), c).toContain(c);
        }
        // An event is an item on the grid (`rounded-sm`), a chip is a pill;
        // a list day's event is a row of a padded list (`rounded-md`).
        expect(classes(schedule.segment)).toContain("rounded-sm");
        expect(classes(schedule.timeEvent)).toContain("rounded-sm");
        expect(classes(schedule.listEvent)).toContain("rounded-md");
        expect(classes(schedule.listEvent)).not.toContain("rounded-sm");
        expect(classes(schedule.segment)).toContain("font-medium");
        expect(classes(chip.item)).toContain("font-medium");
        // The Badge's soft fill: `accent` on `soft`, which reads on a
        // chromatic palette (`contrast` is for content on `base`).
        expect(classes(schedule.segment)).toContain("text-palette-accent");
        // Held, an event lifts as a tile.
        expect(classes(tile.item)).toContain("data-dragging:shadow-lg");
        expect(classes(schedule.segment)).toContain("data-dragging:shadow-lg");
        // The drag preview is the placeholder's box; solid from outside.
        for (const c of [
            "border-dashed",
            "border-palette-ring",
            "bg-palette-ring/15",
        ]) {
            expect(classes(tile.placeholder), c).toContain(c);
            expect(classes(schedule.dragPreview), c).toContain(c);
        }
        expect(classes(tile.placeholder)).toContain(
            "data-[kind=drop]:border-solid",
        );
        expect(classes(schedule.external)).toEqual(["border-solid"]);
        // The focus ring is the foundation's, inside (the grid packs).
        for (const name of [
            "day",
            "slot",
            "segment",
            "timeEvent",
            "more",
        ] as const) {
            for (const c of classes(foundation.focusInset)) {
                expect(classes(schedule[name]), `${name} ${c}`).toContain(c);
            }
        }
    });

    it("keeps the inline axis logical (RTL)", () => {
        for (const [name, member] of Object.entries(schedule)) {
            const physical = classes(member).filter((c) =>
                /^(?:[\w-]+:)*-?(?:left|right|ml|mr|pl|pr|border-l|border-r|rounded-l|rounded-r|rounded-tl|rounded-tr|rounded-bl|rounded-br)-/.test(
                    c,
                ),
            );
            expect(physical, name).toEqual([]);
        }
        expect(classes(schedule.chevron)).toContain("rtl:rotate-180");
    });
});

describe("the event-calendar layer", () => {
    it("mirrors the package's core parts one-to-one, aliased (S3)", async () => {
        const core = await read("parts.tsx");
        const controls = await read("controls.tsx");
        expect(core).toContain("Calendar as CalendarPrimitive");
        for (const part of Object.keys(CalendarPrimitive)) {
            expect(`${core}\n${controls}`, part).toContain(
                `<CalendarPrimitive.${part}`,
            );
        }
        const namespace = await readFile(
            path.join(REGISTRY, "ui/event-calendar.tsx"),
            "utf-8",
        );
        const members =
            namespace
                .match(/export const EventCalendar = \{([\s\S]*?)\};/)?.[1]
                ?.match(/\w+/g) ?? [];
        for (const part of Object.keys(CalendarPrimitive)) {
            expect(members, part).toContain(part);
        }
    });

    it("styles each feature entry's parts from that entry only (tree-shaking)", async () => {
        const features: [string, object, string[]][] = [
            ["selection", selectionEntry, ["Selection"]],
            ["drag-and-drop", dragAndDropEntry, ["DragPreview"]],
            ["resize", resizeEntry, ["DragPreview", "ResizeHandle"]],
            ["now-indicator", nowIndicatorEntry, ["NowIndicator"]],
            ["constraints", constraintsEntry, ["BusinessHours"]],
            ["external-drop", externalDropEntry, []],
            ["recurrence", recurrenceEntry, []],
            ["event-sources", eventSourcesEntry, []],
        ];
        const namespace = await readFile(
            path.join(REGISTRY, "ui/event-calendar.tsx"),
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
        // Each piece imports its own entry (`/resize`'s DragPreview is the
        // drag and drop one), and no other file of the layer but the
        // template imports a feature entry.
        for (const entry of [
            "selection",
            "drag-and-drop",
            "resize",
            "now-indicator",
            "constraints",
            "event-sources",
        ]) {
            const source = (await read(`features/${entry}.tsx`)).replace(
                /^\s*\/\/.*$/gm,
                "",
            );
            expect(source, entry).toContain(
                `from "@fragiola/calendar-react/${entry}"`,
            );
            expect(source, entry).not.toMatch(
                new RegExp(`@fragiola/calendar-react/(?!${entry}")`),
            );
        }
        for (const file of ["parts.tsx", "controls.tsx", "layout.tsx"]) {
            expect(await read(file), file).not.toMatch(
                /@fragiola\/calendar-react\//,
            );
        }
    });

    it("re-exports no model API (S2)", async () => {
        const namespace = await readFile(
            path.join(REGISTRY, "ui/event-calendar.tsx"),
            "utf-8",
        );
        expect(namespace).not.toMatch(
            /^import[^;]*from "@fragiola\/calendar-react/m,
        );
        expect(namespace).not.toMatch(/^export (?!const EventCalendar = )/m);
    });

    it("composes the registry for the navigation, the view switch, +N more and loading", async () => {
        const controls = await read("controls.tsx");
        expect(controls).toContain('from "#/atoms/clickable"');
        expect(controls).toContain('from "#/ui/segmented-control"');
        expect(controls).toMatch(/<Clickable\.Button\s+variant="outline"/);
        expect(await read("layout.tsx")).toContain('from "#/ui/popover"');
        expect(await read("features/event-sources.tsx")).toContain(
            'from "#/ui/spinner"',
        );
        // A part that renders a registry item gives it no `data-slot`: it
        // would replace the item's own (port report, Epic #201).
        for (const name of ["Previous", "Next", "Today", "ViewButton"]) {
            const body =
                controls.match(
                    new RegExp(`function ${name}\\([\\s\\S]*?\\n}\\n`),
                )?.[0] ?? "";
            expect(body, name).not.toContain("data-slot");
        }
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
        // Its own props stay under the ceiling of 7, flat: the one it
        // declares beside the Root's defaultEvents, defaultView,
        // defaultDate, onEventsChange, settings and className.
        const own =
            code.match(
                /"children" \| "model" \| "features" \| "render"\n?\s*> & \{([\s\S]*?)\n\};/,
            )?.[1] ?? "";
        const props = own.match(/^\s+[\w"-]+\??:/gm) ?? [];
        expect(props.length).toBe(1);
    });
});
