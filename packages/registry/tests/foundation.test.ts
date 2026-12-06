import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { everyBase } from "./base-sources";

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

async function sources(dir: string): Promise<string[]> {
    const entries = await readdir(dir, { withFileTypes: true });
    const files: string[] = [];
    for (const entry of entries) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) files.push(...(await sources(full)));
        else if (/\.tsx?$/.test(entry.name)) files.push(full);
    }
    return files;
}

// Comments explain the drift they replaced, so they may name the classes.
function code(source: string): string {
    return source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
}

/** The text of the call whose opening parenthesis is at `open`. */
function block(text: string, open: number): string {
    let depth = 0;
    for (let i = open; i < text.length; i++) {
        if (text[i] === "(") depth++;
        else if (text[i] === ")" && --depth === 0) {
            return text.slice(open, i + 1);
        }
    }
    return text.slice(open);
}

/** Every `cn(…)` and `tv(…)` call of a source: one element's class list. */
function classLists(text: string): string[] {
    return [...text.matchAll(/(?<![\w.])(?:cn|tv)\(/g)].map((match) =>
        block(text, match.index + match[0].length - 1),
    );
}

describe("foundation", () => {
    it("is the only file that spells the visual language's ideas", async () => {
        const offenders: string[] = [];
        for (const file of await sources(REGISTRY)) {
            const name = path.relative(REGISTRY, file);
            if (name === "families/foundation.ts" || PENDING.has(name)) {
                continue;
            }
            const text = code(await readFile(file, "utf-8"));
            for (const { idea, pattern } of RESTATED) {
                if (pattern.test(text)) offenders.push(`${name}: ${idea}`);
            }
        }
        expect(offenders).toEqual([]);
    });

    it("never resets the outline beside a focus ring", async () => {
        // `outline-none` sets the outline STYLE to none in Tailwind 4, and
        // the `outline-2` of a focus member inherits it: the ring never
        // draws, with no error anywhere (families/foundation.ts). So one
        // class list never holds both. This was the navigation trigger's
        // and the OTP slot's bug.
        const RING =
            /foundation\.(?:focus|focusInset|fieldFocus|focusNested)\(|field\.row\(|LINK_TEXT/;
        const offenders: string[] = [];
        for (const file of await sources(REGISTRY)) {
            const text = code(await readFile(file, "utf-8"));
            for (const list of classLists(text)) {
                if (/(?<![\w:-])outline-none/.test(list) && RING.test(list)) {
                    offenders.push(path.relative(REGISTRY, file));
                    break;
                }
            }
        }
        expect(offenders).toEqual([]);
    });

    it("marks a field row that is itself the control", async () => {
        // `fieldFocus` fires on the `.field-control` marker (global.css,
        // `field-focus`). A trigger or a slot that is drawn as `field.row()`
        // and takes the focus itself must carry the marker, or it shows the
        // browser's ring instead of the registry's. This was Select's.
        const offenders: string[] = [];
        for (const file of await sources(REGISTRY)) {
            const text = code(await readFile(file, "utf-8"));
            for (const match of text.matchAll(
                /data-slot="[\w-]*(?:trigger|otp-field-input)"\s+className=\{cn\(/g,
            )) {
                const list = block(text, match.index + match[0].length - 1);
                if (/field\.row\(/.test(list) && !/field-control/.test(list)) {
                    offenders.push(
                        `${path.relative(REGISTRY, file)}: ${match[0].split('"')[1]}`,
                    );
                }
            }
        }
        expect(offenders).toEqual([]);
    });

    it("never reads a --color-palette-* variable in an arbitrary value", async () => {
        // Tailwind declares the `--color-palette-*` theme variables once, on
        // :root, where no palette is applied: read through `var()` they
        // resolve to nothing and the colour is dropped, silently. Arbitrary
        // values read the palette's own `--palette-*` roles.
        const offenders: string[] = [];
        for (const file of await sources(REGISTRY)) {
            const text = code(await readFile(file, "utf-8"));
            if (/var\(--color-palette-/.test(text)) {
                offenders.push(path.relative(REGISTRY, file));
            }
        }
        expect(offenders).toEqual([]);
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
            "families/field.tsx",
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
