import { readFile } from "node:fs/promises";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { everyBase } from "./base-sources";
import { callAt, classLists, sourceFiles } from "./framework-sources";

// ─── Foundation guard ───────────────────────────────────────────────────────
// The visual language (docs/visual-language.md) lives in ONE family,
// `families/foundation.ts`. A family or component that writes one of its
// ideas itself — a focus ring, the soft hover, the highlighted item, the
// checked fill — is how the registry drifted into several designs: each copy
// was written in its own words (offset 0, offset 1, a 1px outline…). So the
// classes that spell those ideas may appear in the foundation only; every
// other file composes the member.
//
// PENDING lists the files the visual-language pass has not reached yet. It
// only shrinks: a file leaves it when it composes the foundation, and a new
// file never joins it.

const ROOT = path.resolve(import.meta.dirname, "..");
const REGISTRY = path.join(ROOT, "registry");

// Each idea, and the classes that would restate it.
// The focus ring is matched on the standard focus variants only. A library's
// own focus target (the grid's focused cell, `[:focus-visible>&]` on a tree
// row) and its drag-and-drop outlines are its own vocabulary (architecture.md
// §2, "Normalize state before sharing"); they keep the ring's values by
// review. A conditional hover (`data-draggable:hover:`) is the same case.
const RESTATED: { idea: string; pattern: RegExp }[] = [
    {
        idea: "focus ring",
        pattern: /(?<![\w:\]-])(?:focus-visible|field-focus|focus):outline-/,
    },
    { idea: "hover", pattern: /(?<![\w:\]-])hover:bg-palette-soft/ },
    { idea: "highlighted", pattern: /highlighted:bg-palette-soft/ },
    {
        idea: "current",
        pattern: /(?<![\w-])(?:current|data-active):bg-palette-soft/,
    },
    {
        idea: "selected",
        pattern: /(?<![\w-])(?:selected|data-selected):bg-palette-soft/,
    },
    { idea: "checked", pattern: /data-checked:bg-palette-/ },
];

const PENDING = new Set<string>();

// Comments explain the drift they replaced, so they may name the classes.
function code(source: string): string {
    return source
        .replace(/<!--[\s\S]*?-->/g, "")
        .replace(/\/\*[\s\S]*?\*\//g, "")
        .replace(/\/\/.*$/gm, "");
}

// Each check reads one source (`text` with its comments out) in any
// framework: a React component, a Vue single-file component or an Angular
// directive (tests/framework-sources.ts), and returns what it refuses.

/** The ideas a file spells instead of composing the foundation's member. */
function restated(name: string, text: string): string[] {
    return RESTATED.filter(({ pattern }) => pattern.test(text)).map(
        ({ idea }) => `${name}: ${idea}`,
    );
}

/** A class list holding `outline-none` beside a focus ring. */
function ringReset(name: string, text: string): string[] {
    const RING =
        /foundation\.(?:focus|focusInset|fieldFocus|focusNested)\(|field\.row\(|LINK_TEXT/;
    return classLists(text).some(
        (list) => /(?<![\w:-])outline-none/.test(list) && RING.test(list),
    )
        ? [name]
        : [];
}

/** A trigger or slot drawn as `field.row()` without the `field-control` marker. */
function unmarkedRow(name: string, text: string): string[] {
    const offenders: string[] = [];
    // React (`className={cn(`) and Vue (`:class="cn(`): the class list follows the slot.
    for (const match of text.matchAll(
        /data-slot="[\w-]*(?:trigger|otp-field-input)"\s+(?:className=\{|:class=")cn\(/g,
    )) {
        const list = callAt(text, match.index + match[0].length - 1);
        if (/field\.row\(/.test(list) && !/field-control/.test(list)) {
            offenders.push(`${name}: ${match[0].split('"')[1]}`);
        }
    }
    // Angular: the slot is a host attribute, the classes a host binding of
    // the same directive: read the directive, from its decorator to the next.
    const decorator = /@(?:Component|Directive)\(/g;
    const starts = [...text.matchAll(decorator)].map((found) => found.index);
    for (const match of text.matchAll(
        /["']data-slot["']\s*:\s*["']([\w-]*(?:trigger|otp-field-input))["']/g,
    )) {
        const start =
            [...starts].reverse().find((index) => index < match.index) ?? 0;
        const end = starts.find((index) => index > match.index) ?? text.length;
        const part = text.slice(start, end);
        if (/field\.row\(/.test(part) && !/field-control/.test(part)) {
            offenders.push(`${name}: ${match[1]}`);
        }
    }
    return offenders;
}

/** A `--color-palette-*` variable read in an arbitrary value. */
function themeVariable(name: string, text: string): string[] {
    return /var\(--color-palette-/.test(text) ? [name] : [];
}

async function everySource(
    check: (name: string, text: string) => string[],
    skip: (name: string) => boolean = () => false,
): Promise<string[]> {
    const offenders: string[] = [];
    for (const file of await sourceFiles(REGISTRY)) {
        const name = path.relative(REGISTRY, file);
        if (skip(name)) continue;
        offenders.push(...check(name, code(await readFile(file, "utf-8"))));
    }
    return offenders;
}

describe("foundation", () => {
    it("is the only file that spells the visual language's ideas", async () => {
        expect(
            await everySource(
                restated,
                (name) =>
                    name === "families/foundation.ts" || PENDING.has(name),
            ),
        ).toEqual([]);
    });

    it("never resets the outline beside a focus ring", async () => {
        // `outline-none` sets the outline STYLE to none in Tailwind 4, and
        // the `outline-2` of a focus member inherits it: the ring never
        // draws, with no error anywhere (families/foundation.ts). So one
        // class list never holds both. This was the navigation trigger's
        // and the OTP slot's bug.
        expect(await everySource(ringReset)).toEqual([]);
    });

    it("marks a field row that is itself the control", async () => {
        // `fieldFocus` fires on the `.field-control` marker (global.css,
        // `field-focus`). A trigger or a slot that is drawn as `field.row()`
        // and takes the focus itself must carry the marker, or it shows the
        // browser's ring instead of the registry's. This was Select's.
        expect(await everySource(unmarkedRow)).toEqual([]);
    });

    it("never reads a --color-palette-* variable in an arbitrary value", async () => {
        // Tailwind declares the `--color-palette-*` theme variables once, on
        // :root, where no palette is applied: read through `var()` they
        // resolve to nothing and the colour is dropped, silently. Arbitrary
        // values read the palette's own `--palette-*` roles.
        expect(await everySource(themeVariable)).toEqual([]);
    });

    it("spells every idea it owns", async () => {
        const text = code(
            await readFile(
                path.join(REGISTRY, "families/foundation.ts"),
                "utf-8",
            ),
        );
        for (const { idea, pattern } of RESTATED) {
            expect(pattern.test(text), idea).toBe(true);
        }
    });

    it("lists only files that still restate an idea as pending", async () => {
        for (const name of PENDING) {
            const text = code(
                await readFile(path.join(REGISTRY, name), "utf-8"),
            );
            expect(
                RESTATED.some(({ pattern }) => pattern.test(text)),
                `${name} composes the foundation: remove it from PENDING`,
            ).toBe(true);
        }
    });

    it("is composed by the control families", async () => {
        for (const name of [
            "families/field.ts",
            "families/choice.ts",
            "families/track.ts",
            "atoms/clickable/index.tsx",
        ]) {
            for (const { label, source } of await everyBase(name)) {
                expect(source, label).toMatch(
                    /from "(\.\/|#\/families\/)foundation"/,
                );
            }
        }
    });

    it("is used by checkbox, radio and switch through the choice family", async () => {
        for (const name of [
            "ui/checkbox.tsx",
            "ui/radio.tsx",
            "ui/switch.tsx",
        ]) {
            for (const { label, source } of await everyBase(name)) {
                expect(source, label).toContain('from "#/families/choice"');
            }
        }
    });
});

describe("the foundation guard in Vue and Angular", () => {
    // The same checks, on a seeded violation in each framework's idiom.
    const vue = (classes: string) => `<script setup lang="ts">
import { cn } from "#/lib/cn";
const props = defineProps<{ class?: string }>();
</script>
<template>
    <button data-slot="select-trigger" :class="cn(${classes}, props.class)"><slot /></button>
</template>`;
    const angular = (
        classes: string,
    ) => `import { computed, Directive, input } from "@angular/core";
@Directive({
    selector: "[fuiSelectTrigger]",
    host: { "data-slot": "select-trigger", "[class]": "classes()" },
})
export class SelectTrigger {
    readonly userClass = input<string>("", { alias: "class" });
    protected readonly classes = computed(() => cn(${classes}, this.userClass()));
}`;

    it("refuses a restated idea", () => {
        expect(restated("x.vue", code(vue('"hover:bg-palette-soft"')))).toEqual(
            ["x.vue: hover"],
        );
        expect(
            restated("x.ts", code(angular('"focus-visible:outline-2"'))),
        ).toEqual(["x.ts: focus ring"]);
        expect(
            restated(
                "x.vue",
                code(
                    '<template><div class="data-checked:bg-palette-base" /></template>',
                ),
            ),
        ).toEqual(["x.vue: checked"]);
    });

    it("refuses outline-none beside a focus ring", () => {
        expect(
            ringReset("x.vue", code(vue('foundation.focus(), "outline-none"'))),
        ).toEqual(["x.vue"]);
        expect(
            ringReset(
                "x.ts",
                code(angular('foundation.focus(), "outline-none"')),
            ),
        ).toEqual(["x.ts"]);
        expect(ringReset("x.vue", code(vue("foundation.focus()")))).toEqual([]);
    });

    it("refuses a field row trigger without the control marker", () => {
        expect(unmarkedRow("x.vue", code(vue("field.row()")))).toEqual([
            "x.vue: select-trigger",
        ]);
        expect(unmarkedRow("x.ts", code(angular("field.row()")))).toEqual([
            "x.ts: select-trigger",
        ]);
        expect(
            unmarkedRow("x.vue", code(vue('field.row(), "field-control"'))),
        ).toEqual([]);
    });

    it("refuses a --color-palette-* variable", () => {
        expect(
            themeVariable(
                "x.ts",
                code(angular('"bg-[var(--color-palette-base)]"')),
            ),
        ).toEqual(["x.ts"]);
    });
});
