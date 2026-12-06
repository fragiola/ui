import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { describe, expect, it } from "vitest";

// The shape policy (docs/architecture.md §4, "Radius roles";
// docs/visual-language.md, "Shape"): every corner has one role, and the role
// says which radius it takes and whether it follows `data-radius`.
//
//   control    rounded-control        something you press or type in
//   pill       rounded-pill           a pill by style
//   circle     rounded-full           an intrinsic circle; never changes
//   container  rounded-lg             stands on the floor or floats over it
//   item       rounded-md / -sm       an item inside a container
//   mark       rounded-sm             a small mark
//   structure  none                   builds the layout; square at every level
//
// What you press or what floats follows the axis; what builds the layout
// stays straight. This guard reads every family: a member that draws a
// corner must be classified in ROLES and carry its role's radius, and a
// STRUCTURE member may carry none. A new rounded member fails until it is
// given a role here, which is the point: the decision is made once, on
// purpose, and not by copying the neighbour's class.

type Role = "control" | "pill" | "circle" | "container" | "item" | "mark";

// The radius steps a role may write. `none` (a side squared against its
// neighbour) and `[inherit]` are allowed everywhere.
const ALLOWED: Record<Role, RegExp> = {
    control:
        /^(?:control|\(--field-radius\)|\[max\(0px,calc\(var\(--field-radius\)-2px\)\)\])$/,
    pill: /^pill$/,
    circle: /^full$/,
    container: /^(?:lg|\[max\(0px,calc\(var\(--radius-lg\)_-_1px\)\)\])$/,
    item: /^(?:md|sm|\[calc\(var\(--radius-md\)\*1\.25\)\])$/,
    mark: /^sm$/,
};

// Parts of a layout: no radius class and no radius expression, at any level.
const STRUCTURE: Record<string, readonly string[]> = {
    dock: [
        "root",
        "row",
        "tabset",
        "header",
        "tabList",
        "scrollingTabList",
        "tab",
        "tabLabel",
        "tabMarker",
        "actions",
        "panel",
        "splitter",
        "dropIndicator",
        "edgeIndicator",
        "border",
        "borderContent",
        "popoutRoot",
    ],
    split: ["group", "panel", "separator"],
    sheet: ["grid", "header", "headerRow", "headerCell", "row"],
    pivot: ["table", "head", "row", "corner", "headerCell", "cell"],
    timeline: [
        "scale",
        "scaleRow",
        "scaleCell",
        "listHeader",
        "row",
        "cell",
        "nameCell",
        "timelineCell",
        "dropIndicator",
    ],
    schedule: [
        "columnHeaders",
        "columnHeader",
        "week",
        "day",
        "allDayRow",
        "slotRow",
        "slot",
        "columns",
        "column",
    ],
    graph: ["background"],
};

// Every family member that draws a corner, and its role. Two roles: the
// member draws two corners (a thumb and its inner dot, a bar and its
// milestone).
const ROLES: Record<string, Record<string, Role | readonly Role[]>> = {
    calendar: {
        cell: "item",
        monthCell: "item",
        item: "item",
        band: "item",
        preview: "item",
        preset: "item",
        viewTrigger: "control",
    },
    chip: { item: "pill", tag: "pill", remove: "pill" },
    choice: { mark: "mark", track: "pill", thumb: "pill" },
    color: {
        area: "container",
        areaThumb: "circle",
        wheelTrack: "circle",
        wheelThumb: "circle",
        sliderTrack: "pill",
        sliderThumb: "circle",
        swatch: "item",
        swatchItem: "item",
        pickerSwatch: "item",
    },
    dock: { tabAction: "mark", splitterMark: "pill" },
    drag: {
        handle: "item",
        sortableGroup: "container",
        overlay: "container",
        item: "container",
    },
    field: {
        row: "control",
        addon: "control",
        inset: "control",
        segment: "mark",
    },
    file: {
        dropZone: "container",
        icon: "container",
        item: "container",
        preview: "item",
    },
    foundation: {
        panel: "container",
        raised: "container",
        overlay: "container",
        grip: "item",
    },
    graph: {
        root: "container",
        node: "container",
        group: "container",
        port: "circle",
        edgeLabel: "pill",
        controls: "container",
        toolbar: "container",
        selectionBox: "mark",
        nodesSelection: "container",
        panel: "container",
        minimap: "container",
        resizeHandle: "circle",
        resizeMark: "pill",
    },
    handle: { mark: "pill", edgeMark: "pill" },
    layer: { panel: "container" },
    menu: {
        item: "item",
        selectableItem: "item",
        subTrigger: "item",
        barItem: "item",
        list: "container",
        option: "item",
        navItem: "item",
        navSubItem: "item",
    },
    pivot: {
        area: "container",
        field: "pill",
        value: "pill",
        dropIndicator: "container",
        dragPreview: "pill",
        frame: "container",
    },
    popup: { content: "container", tooltip: "item" },
    query: {
        group: "container",
        rules: "item",
        handle: "item",
        empty: "container",
        dropIndicator: "container",
    },
    schedule: {
        dayGrid: "container",
        timeGrid: "container",
        dayNumber: "item",
        more: "item",
        segment: "item",
        timeEvent: "item",
        list: "container",
        listEvent: "item",
        selection: "item",
        dragPreview: "item",
        resizeHandle: "pill",
        nowIndicator: "circle",
    },
    sheet: { root: "container", cell: "item" },
    split: { grip: "pill" },
    tile: {
        root: "container",
        cells: "circle",
        item: "container",
        content: "container",
        dragHandle: "item",
        resizeMark: "pill",
        placeholder: "container",
        dragSource: "item",
        dragPreview: "container",
    },
    timeline: {
        root: "container",
        bar: "item",
        progress: "item",
        resizeHandle: "pill",
        progressHandle: "circle",
        dragPreview: "item",
        linkHandle: "circle",
        baseline: "pill",
    },
    toast: { root: "container" },
    track: { rail: "pill", fill: "pill" },
    tree: { root: "item", row: "item", dropIndicator: "item" },
};

// Items on a grid take the small step, never the list item's: an event and
// a bar are capped by their cell.
const GRID_ITEMS: Record<string, readonly string[]> = {
    schedule: ["segment", "timeEvent", "more", "selection", "dragPreview"],
    timeline: ["bar", "dragPreview"],
};

const REGISTRY = path.resolve(import.meta.dirname, "../registry");
const FAMILIES = path.join(REGISTRY, "families");

/** The utility of a class, its variants dropped (`a:b:[c:d]:x` → `x`). */
function utility(cls: string): string {
    let depth = 0;
    let start = 0;
    for (let i = 0; i < cls.length; i++) {
        const ch = cls[i];
        if (ch === "[" || ch === "(") depth++;
        else if (ch === "]" || ch === ")") depth--;
        else if (ch === ":" && depth === 0) start = i + 1;
    }
    return cls.slice(start);
}

/** The radius step a utility writes (`rounded-s-md` → `md`), or null. */
function radiusStep(cls: string): string | null {
    const match =
        /^rounded(?:-(?:ss|se|es|ee|tl|tr|bl|br|s|e|t|b|l|r))?(?:-(.+))?$/.exec(
            utility(cls),
        );
    if (!match) return null;
    return match[1] ?? "DEFAULT";
}

async function families() {
    const files = (await readdir(FAMILIES)).filter((f) => /\.tsx?$/.test(f));
    const out: { family: string; member: string; classes: string[] }[] = [];
    for (const file of files.sort()) {
        const mod = (await import(path.join(FAMILIES, file))) as Record<
            string,
            unknown
        >;
        for (const [family, members] of Object.entries(mod)) {
            if (!members || typeof members !== "object") continue;
            for (const [member, fn] of Object.entries(members)) {
                if (typeof fn !== "function") continue;
                let value: unknown;
                try {
                    value = (fn as () => unknown)();
                } catch {
                    continue;
                }
                if (typeof value !== "string") continue;
                out.push({
                    family,
                    member,
                    classes: value.split(/\s+/).filter(Boolean),
                });
            }
        }
    }
    return out;
}

async function sources(dir: string): Promise<string[]> {
    const entries = await readdir(dir, { withFileTypes: true });
    const nested = await Promise.all(
        entries.map((entry) => {
            const full = path.join(dir, entry.name);
            if (entry.isDirectory()) return sources(full);
            return /\.(?:tsx?|vue|css)$/.test(entry.name) ? [full] : [];
        }),
    );
    return nested.flat();
}

/**
 * An arbitrary radius that does not follow the axis down to zero: not an
 * expression over a radius token, additive, or a subtraction not floored.
 * Reads a source in any framework (React, a Vue SFC, an Angular directive)
 * or a stylesheet.
 */
function arbitraryRadii(name: string, source: string): string[] {
    const problems: string[] = [];
    for (const match of source.matchAll(
        /(?<![\w-])rounded(?:-(?:ss|se|es|ee|tl|tr|bl|br|s|e|t|b|l|r))?-\[([^\]\s]+)\]/g,
    )) {
        const value = match[1] ?? "";
        if (value === "inherit") continue;
        const token = /var\(--(?:radius-[a-z]+|field-radius)\)/.test(value);
        const additive = /\+/.test(value);
        const floored = !/-_?\d|_-_/.test(value) || /max\(0px,/.test(value);
        if (!token || additive || !floored) {
            problems.push(`${name}: ${match[0]}`);
        }
    }
    return problems;
}

describe("shape policy", () => {
    it("structure draws no corner, at any radius level", async () => {
        const all = await families();
        for (const [family, members] of Object.entries(STRUCTURE)) {
            for (const member of members) {
                const found = all.find(
                    (m) => m.family === family && m.member === member,
                );
                expect(found, `${family}.${member} exists`).toBeDefined();
                const rounded = (found?.classes ?? []).filter(
                    (c) => radiusStep(c) !== null,
                );
                expect(rounded, `${family}.${member} is structure`).toEqual([]);
            }
        }
    });

    it("every member that draws a corner has a role, and its role's radius", async () => {
        const problems: string[] = [];
        for (const { family, member, classes } of await families()) {
            const steps = classes
                .map(radiusStep)
                .filter((s): s is string => s !== null)
                .filter((s) => s !== "none" && s !== "[inherit]");
            if (steps.length === 0) continue;
            const role = ROLES[family]?.[member];
            if (!role) {
                problems.push(
                    `${family}.${member} draws a corner (${steps.join(", ")}) and has no role: classify it in tests/shape.test.ts`,
                );
                continue;
            }
            const roles = typeof role === "string" ? [role] : role;
            for (const step of steps) {
                if (!roles.some((r) => ALLOWED[r].test(step))) {
                    problems.push(
                        `${family}.${member} is ${roles.join(" / ")} and writes rounded-${step}`,
                    );
                }
            }
        }
        expect(problems).toEqual([]);
    });

    it("no role is left for a member that no longer draws a corner", async () => {
        const all = await families();
        for (const [family, members] of Object.entries(ROLES)) {
            for (const member of Object.keys(members)) {
                const found = all.find(
                    (m) => m.family === family && m.member === member,
                );
                const draws = (found?.classes ?? []).some(
                    (c) => radiusStep(c) !== null,
                );
                expect(draws, `${family}.${member} draws a corner`).toBe(true);
            }
        }
    });

    it("an item on a grid takes the small step", async () => {
        const all = await families();
        for (const [family, members] of Object.entries(GRID_ITEMS)) {
            for (const member of members) {
                const found = all.find(
                    (m) => m.family === family && m.member === member,
                );
                const steps = (found?.classes ?? [])
                    .map(radiusStep)
                    .filter((s) => s !== null && s !== "none");
                expect(steps, `${family}.${member}`).toContain("sm");
                expect(steps, `${family}.${member}`).not.toContain("md");
            }
        }
    });

    it("an arbitrary radius follows the axis down to zero", async () => {
        // `rounded-[6px]` ignores `data-radius`; `calc(var(--radius-md)+2px)`
        // keeps 2px at `flat`. An arbitrary radius is an expression over a
        // radius token that is 0 when the token is: a product, or a
        // subtraction floored with `max(0px, …)`.
        const problems: string[] = [];
        for (const file of await sources(REGISTRY)) {
            problems.push(
                ...arbitraryRadii(
                    path.relative(REGISTRY, file),
                    await readFile(file, "utf8"),
                ),
            );
        }
        expect(problems).toEqual([]);
    });
});

describe("the shape guard in Vue and Angular", () => {
    it("refuses an arbitrary radius that ignores the axis, in a template or a host binding", () => {
        expect(
            arbitraryRadii(
                "kbd.vue",
                '<template><kbd class="rounded-[6px]"><slot /></kbd></template>',
            ),
        ).toEqual(["kbd.vue: rounded-[6px]"]);
        expect(
            arbitraryRadii(
                "kbd.directive.ts",
                'host: { class: "rounded-s-[calc(var(--radius-md)+2px)]" }',
            ),
        ).toEqual(["kbd.directive.ts: rounded-s-[calc(var(--radius-md)+2px)]"]);
        expect(
            arbitraryRadii(
                "kbd.vue",
                '<template><kbd class="rounded-[max(0px,calc(var(--field-radius)-2px))]" /></template>',
            ),
        ).toEqual([]);
    });
});
