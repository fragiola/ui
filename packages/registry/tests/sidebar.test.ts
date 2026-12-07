import { readdir, readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { everyBase } from "./base-sources";

// ─── The sidebar's mobile threshold ─────────────────────────────────────────
// ui/sidebar.tsx (and its Vue and Angular ports) decides desktop vs mobile twice: in CSS, with the
// `@2xl/sidebar:` container variant (first paint, no JS), and in JS, with a
// ResizeObserver that decides whether the Drawer mounts. They are one
// decision in two languages; if they drift, a band of widths shows neither
// the desktop sidebar nor a way to open the Drawer.

// Vue's sidebar is one SFC per part: its sources read as one, beside each
// base's ui/sidebar.tsx.
async function vueSidebar(): Promise<{ source: string }> {
    const dir = path.resolve(
        import.meta.dirname,
        "../registry/frameworks/vue/ui/sidebar",
    );
    const files = (await readdir(dir)).sort();
    const sources = await Promise.all(
        files.map((file) => readFile(path.join(dir, file), "utf-8")),
    );
    return { source: sources.join("\n") };
}

// Angular's sidebar is one file, as React's.
async function angularSidebar(): Promise<{ source: string }> {
    const file = path.resolve(
        import.meta.dirname,
        "../registry/frameworks/angular/ui/sidebar.ts",
    );
    return { source: await readFile(file, "utf-8") };
}

async function sidebarSources(): Promise<{ source: string }[]> {
    return [
        ...(await everyBase("ui/sidebar.tsx")),
        await vueSidebar(),
        await angularSidebar(),
    ];
}

async function tailwindContainer(size: string): Promise<string> {
    const require = createRequire(import.meta.url);
    const theme = await readFile(
        path.join(
            path.dirname(require.resolve("tailwindcss/package.json")),
            "theme.css",
        ),
        "utf-8",
    );
    const value = theme.match(new RegExp(`--container-${size}:\\s*([^;]+);`));
    if (!value?.[1])
        throw new Error(`theme.css declares no --container-${size}`);
    return value[1].trim();
}

describe("sidebar mobile threshold", () => {
    it("the JS threshold equals the container variant the classes use", async () => {
        for (const { source } of await sidebarSources()) {
            const constant = source.match(
                /const SIDEBAR_MOBILE_THRESHOLD_REM = (\d+(?:\.\d+)?);/,
            );
            expect(
                constant,
                "SIDEBAR_MOBILE_THRESHOLD_REM not found",
            ).not.toBeNull();

            const sizes = new Set(
                [...source.matchAll(/@([\w-]+)\/sidebar:/g)].map(
                    ([, size]) => size,
                ),
            );
            expect([...sizes]).toEqual(["2xl"]);
            expect(await tailwindContainer("2xl")).toBe(`${constant?.[1]}rem`);
        }
    });
});

// ─── One palette declaration per mode ───────────────────────────────────────
// The Root declares the palette and takes `className`, so a swap on it
// (`palette-surface-blue`) re-tints the sidebar. A palette class below it —
// `foundation.raised()` on the floating card, say — would redeclare the six
// roles there and swallow the swap on desktop only.
describe("sidebar palette", () => {
    it("the floating card composes the frame without a palette", async () => {
        for (const { source } of await sidebarSources()) {
            expect(source).toMatch(
                /variant === "floating" &&\s*foundation\.panel\(\{ class: "shadow-sm" \}\)/,
            );
            expect(source).not.toMatch(/foundation\.(?:raised|overlay)\(/);
        }
    });
});
