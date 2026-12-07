import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { parse } from "yaml";
import { BASES } from "../../packages/registry/bases.ts";
import { OTHER_FRAMEWORKS } from "../../packages/registry/frameworks.ts";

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

    it.each(["bases", "registry-smoke"])(
        "runs the %s job on every base of the registry",
        (name) => {
            const job = workflow().jobs[name];
            const listed = job?.strategy?.matrix?.base;
            expect(listed, `the ${name} job's matrix`).toBeDefined();
            expect([...(listed ?? [])].sort()).toEqual(
                BASES.map((base) => base.name).sort(),
            );
        },
    );

    // The other frameworks are served on Fragiola Primitives only (contract
    // v1.10 §7): one job each, building its embed app and checking it.
    it("runs the frameworks job on every other framework of the registry", () => {
        const job = workflow().jobs.frameworks;
        const listed = job?.strategy?.matrix?.framework;
        expect([...(listed ?? [])].sort()).toEqual(
            OTHER_FRAMEWORKS.map((framework) => framework.name).sort(),
        );
        const app = "pnpm --filter examples-$" + "{{ matrix.framework }}";
        const commands = runs(job ?? {});
        expect(commands).toContain(`${app} build`);
        expect(
            commands.some((run) => run.startsWith(`${app} check:embeds`)),
        ).toBe(true);
    });

    // Vue's registry with shadcn-vue, Angular's with `fragiola add` (Epic
    // #283): one smoke job per other framework.
    it("installs every other framework's registry in its own smoke job", () => {
        const job = workflow().jobs["registry-smoke-frameworks"];
        const listed = job?.strategy?.matrix?.framework;
        expect([...(listed ?? [])].sort()).toEqual(
            OTHER_FRAMEWORKS.map((framework) => framework.name).sort(),
        );
        expect(runs(job ?? {})).toContain(
            "pnpm registry:smoke --framework $" + "{{ matrix.framework }}",
        );
    });

    // The Angular smoke runs the released CLI, pinned like the Playwright
    // image: an exact version, never a range or `latest`.
    it("pins the fragiola CLI the Angular smoke installs with", () => {
        const version = JSON.parse(read("packages/registry/package.json"))
            .devDependencies.fragiola;
        expect(version).toMatch(/^\d+\.\d+\.\d+$/);
        expect(read("pnpm-workspace.yaml")).toContain(`fragiola@${version}`);
        expect(read("packages/registry/smoke/angular.ts")).toContain(
            '"node_modules", ".bin", "fragiola"',
        );
    });

    // A push to main runs only the www trigger (guidelines/repository.md#ci):
    // main is what its pull request tested.
    it("runs no test job on a push, and triggers www right away", () => {
        const { on, jobs } = workflow();
        expect(Object.keys(on).sort()).toEqual(
            ["pull_request", "push", "workflow_dispatch"].sort(),
        );
        for (const [name, job] of Object.entries(jobs)) {
            if (name === "trigger-www-build") continue;
            expect(job.if, `${name} on a push`).toBe(
                "github.event_name != 'push'",
            );
        }
        const trigger = jobs["trigger-www-build"];
        expect(trigger?.if).toBe(
            "github.event_name == 'push' && github.ref == 'refs/heads/main'",
        );
        expect(trigger?.needs).toBeUndefined();
    });

    it("installs one base per registry smoke job", () => {
        const smoke = runs(workflow().jobs["registry-smoke"] ?? {});
        expect(
            smoke.filter((run) =>
                /^pnpm registry:smoke --base \$\{\{ matrix\.base \}\}$/.test(
                    run,
                ),
            ),
        ).toHaveLength(1);
        expect(runs(workflow().jobs.checks ?? {}).join("\n")).not.toContain(
            "registry:smoke",
        );
    });

    // check:embeds is dealt over shards (Epic #255): the matrix lists 1..N and
    // the job passes the same N, so no example falls between two counts.
    // The frameworks job is dealt the same way (Epic #280).
    it.each(["bases", "frameworks"])(
        "runs every shard of check:embeds in %s, with the count it passes",
        (name) => {
            const job = workflow().jobs[name];
            const shards = job?.strategy?.matrix?.shard ?? [];
            const flags = runs(job ?? {}).flatMap((run) => [
                ...run.matchAll(
                    /check:embeds --shard \$\{\{ matrix\.shard \}\}\/(\d+)/g,
                ),
            ]);
            expect(
                flags,
                `the ${name} job runs check:embeds --shard <matrix.shard>/N once`,
            ).toHaveLength(1);
            const total = Number(flags[0]?.[1]);
            expect(shards).toEqual(
                Array.from({ length: total }, (_, i) => i + 1),
            );
        },
    );
});
