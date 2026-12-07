import { readFile } from "node:fs/promises";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { cn } from "../registry/lib/cn";
import { sourceFiles } from "./framework-sources";
import { readPaletteNames } from "./palette-utils";

// ─── cn() palette merge guard ───────────────────────────────────────────────
// This is the test that protects the whole Epic: for every ordered pair of
// palette classes, cn(a, b) returns only b. tailwind-merge needs to know that
// both classes belong to one group so the later wins. A palette absent from
// the list in cn.ts leaves both classes in the output, source order wins, and
// the component silently stays the earlier palette.
//
// The prefix-sharing pairs (surface / surface-purple) are exactly where
// tailwind-merge's trie can surprise you — they are included explicitly.

describe("cn() palette merge", () => {
    it("cn(palette-a, palette-b) resolves to only palette-b for every pair", async () => {
        const palettes = await readPaletteNames();
        const failures: string[] = [];
        for (const a of palettes) {
            for (const b of palettes) {
                if (a === b) continue;
                const result = cn(`palette-${a}`, `palette-${b}`);
                // The result must contain palette-b and NOT palette-a. Using
                // word-boundary split so palette-surface does not match as a
                // substring of palette-surface-rose.
                const classList = result.split(/\s+/);
                if (!classList.includes(`palette-${b}`)) {
                    failures.push(`palette-${a} → palette-${b}: missing b`);
                }
                if (classList.includes(`palette-${a}`)) {
                    failures.push(`palette-${a} → palette-${b}: a survived`);
                }
            }
        }
        expect(failures, `Merge failures:\n${failures.join("\n")}`).toEqual([]);
    });

    it("cn(palette-surface, palette-surface-purple) resolves to palette-surface-purple", () => {
        // The prefix-sharing pair — surface must not match surface-purple in
        // the merge group, and vice versa.
        expect(cn("palette-surface", "palette-surface-purple")).toBe(
            "palette-surface-purple",
        );
        expect(cn("palette-surface-purple", "palette-surface")).toBe(
            "palette-surface",
        );
    });

    it("cn(palette-surface, palette-surface-blue) resolves to palette-surface-blue", () => {
        expect(cn("palette-surface", "palette-surface-blue")).toBe(
            "palette-surface-blue",
        );
    });

    it("cn(palette-blue, palette-danger) resolves to palette-danger", () => {
        expect(cn("palette-blue", "palette-danger")).toBe("palette-danger");
    });

    it("cn resolves a palette class against the hardcoded palette-raised in popup/layer", () => {
        // popup.content and layer.panel hardcode palette-raised. A consumer
        // passing a different palette must win.
        expect(cn("palette-raised", "palette-surface-purple")).toBe(
            "palette-surface-purple",
        );
        expect(cn("palette-raised", "palette-blue")).toBe("palette-blue");
    });

    it("cn preserves non-palette classes alongside palette classes", () => {
        const result = cn("px-4 py-2", "palette-blue", "rounded-sm");
        expect(result).toContain("palette-blue");
        expect(result).toContain("px-4");
        expect(result).toContain("py-2");
        expect(result).toContain("rounded-sm");
    });
});

describe("cn() control height merge", () => {
    it("lets a smaller box replace the control height", () => {
        expect(cn("min-h-control px-3", "min-h-8")).toBe("px-3 min-h-8");
        expect(cn("h-control", "h-8")).toBe("h-8");
    });
});

// ─── The consumer's class goes through cn() in every framework ──────────────
// The merge above only protects a part that calls it. A React part merges its
// `className` with cn(); a Vue part declares `class` as a prop (so it does not
// fall through unmerged) and merges `props.class`; an Angular directive reads
// the consumer's `class` through an input aliased `class` and binds the merge
// on its host. A part that styles its element and skips the merge leaves a
// consumer's `palette-danger` beside its own palette: both apply, source order
// wins.

/** A Vue or Angular part that styles its element without merging the consumer's class. */
function unmergedClass(name: string, source: string): string[] {
    // A block's pieces are no parts: they take no class (React's take no
    // `className`); the block's one class channel is its entry (B6).
    if (/^[^/]+\/blocks\/[^/]+\/components\//.test(name)) return [];
    if (name.endsWith(".vue")) {
        // A block's own component that declares no `class` takes none (as
        // React's, with no `className`): there is no consumer's class to merge.
        if (
            name.startsWith("vue/blocks/") &&
            !/defineProps<[\s\S]*?\bclass\?:/.test(source)
        )
            return [];
        const styled = /(?<![\w-]):class\s*=/.test(source);
        const merged =
            /defineProps<[\s\S]*?\bclass\?:/.test(source) &&
            /cn\([\s\S]*?props\.class/.test(source);
        return styled && !merged ? [name] : [];
    }
    if (/@(?:Directive|Component)\(/.test(source)) {
        const styled = /["']\[class\]["']\s*:/.test(source);
        const merged =
            /alias:\s*["']class["']/.test(source) && /cn\(/.test(source);
        return styled && !merged ? [name] : [];
    }
    return [];
}

describe("the consumer's class in Vue and Angular", () => {
    it("every Vue and Angular part that styles its element merges the consumer's class with cn()", async () => {
        const dir = path.resolve(import.meta.dirname, "../registry/frameworks");
        const offenders: string[] = [];
        for (const file of await sourceFiles(dir)) {
            offenders.push(
                ...unmergedClass(
                    path.relative(dir, file),
                    await readFile(file, "utf-8"),
                ),
            );
        }
        expect(offenders).toEqual([]);
    });

    it("refuses a part that skips the merge", () => {
        expect(
            unmergedClass(
                "kbd.vue",
                '<script setup lang="ts">\nconst props = defineProps<{ class?: string }>();\n</script>\n<template><kbd :class="[\'rounded-sm\', props.class]" /></template>',
            ),
        ).toEqual(["kbd.vue"]);
        expect(
            unmergedClass(
                "vue/blocks/x-01/components/panel.vue",
                '<template><div :class="foundation.panel()" /></template>',
            ),
        ).toEqual([]);
        expect(
            unmergedClass(
                "kbd.directive.ts",
                '@Directive({ selector: "[fuiKbd]", host: { "[class]": "classes()" } })\nexport class Kbd { classes = () => "rounded-sm"; }',
            ),
        ).toEqual(["kbd.directive.ts"]);
        expect(
            unmergedClass(
                "kbd.vue",
                '<script setup lang="ts">\nconst props = defineProps<{ class?: string }>();\n</script>\n<template><kbd :class="cn(\'rounded-sm\', props.class)" /></template>',
            ),
        ).toEqual([]);
        expect(
            unmergedClass(
                "kbd.directive.ts",
                '@Directive({ selector: "[fuiKbd]", host: { "[class]": "classes()" } })\nexport class Kbd { userClass = input("", { alias: "class" }); classes = computed(() => cn("rounded-sm", this.userClass())); }',
            ),
        ).toEqual([]);
    });
});
