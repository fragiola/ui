import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { parse } from "yaml";
import { BASES } from "../../packages/registry/bases.ts";

const root = join(import.meta.dirname, "../..");
const read = (path: string) => readFileSync(join(root, path), "utf8");

type Job = {
    if?: string;
    needs?: string | string[];
    strategy?: { matrix?: Record<string, unknown[]> };
    steps?: Array<{ run?: string }>;
};
const workflow = () =>
    parse(read(".github/workflows/ci.yml")) as {
        on: Record<string, unknown>;
        jobs: Record<string, Job>;
    };
const runs = (job: Job) => (job.steps ?? []).flatMap((step) => step.run ?? []);

// The Site export job runs in Playwright's image instead of installing Chromium (Epic #129, as
// fragiola/data-grid Epic #162): its browsers are the ones of its version, so the tag follows
// the `playwright` package `check:embeds` uses.
describe("the CI workflow", () => {
    it("runs the Playwright jobs in the image of the Playwright check:embeds uses", () => {
        const version = JSON.parse(read("examples/react/package.json"))
            .devDependencies.playwright;
        expect(version).toMatch(/^\d+\.\d+\.\d+$/);
        const images = [
            ...read(".github/workflows/ci.yml").matchAll(
                /mcr\.microsoft\.com\/playwright:v([\d.]+)-noble/g,
            ),
        ].map((match) => match[1]);
        expect(images.length).toBeGreaterThan(0);
        expect(new Set(images)).toEqual(new Set([version]));
    });

    it("installs no browser", () => {
        expect(read(".github/workflows/ci.yml")).not.toContain(
            "playwright install",
        );
    });

    it("runs the per-base job on every base of the registry", () => {
        const listed = workflow().jobs.bases?.strategy?.matrix?.base;
        expect(listed, "the bases job's matrix").toBeDefined();
        expect([...(listed ?? [])].sort()).toEqual(
            BASES.map((base) => base.name).sort(),
        );
    });

    // check:embeds is dealt over shards (Epic #255): the matrix lists 1..N and
    // the job passes the same N, so no example falls between two counts.
    it("runs every shard of check:embeds, with the count it passes", () => {
        const bases = workflow().jobs.bases;
        const shards = bases?.strategy?.matrix?.shard ?? [];
        const flags = runs(bases ?? {}).flatMap((run) => [
            ...run.matchAll(
                /check:embeds --shard \$\{\{ matrix\.shard \}\}\/(\d+)/g,
            ),
        ]);
        expect(
            flags,
            "the bases job runs check:embeds --shard <matrix.shard>/N once",
        ).toHaveLength(1);
        const total = Number(flags[0]?.[1]);
        expect(shards).toEqual(Array.from({ length: total }, (_, i) => i + 1));
    });
});
