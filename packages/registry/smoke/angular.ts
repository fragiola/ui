// Registry smoke test, Angular: install every Angular item (r/angular/, built
// from registry/frameworks/angular/registry.json) with the released
// `fragiola add` (fragiola/cli, the exact version in package.json) into a
// fresh Angular 22 project, offline, then check where every file landed and
// that its imports survived, and build the project with the Angular CLI.
// `pnpm registry:smoke --framework angular`; see smoke/README.md.
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import {
    chmod,
    mkdir,
    mkdtemp,
    readdir,
    readFile,
    rm,
    symlink,
    writeFile,
} from "node:fs/promises";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { homedir } from "node:os";
import path from "node:path";
import { findFramework, frameworkOutputDir } from "../frameworks.ts";
import { splitDependency } from "../scripts/dependencies.ts";

const PACKAGE = path.resolve(import.meta.dirname, "..");
const ANGULAR = findFramework("angular");
const SERVED = path.join(PACKAGE, "dist", "r", frameworkOutputDir(ANGULAR));
const CLI = path.join(PACKAGE, "node_modules", ".bin", "fragiola");
// The project builds with the Angular embed app's toolchain (the Angular CLI
// and its application builder, the compiler on TypeScript 6.0, Tailwind's
// PostCSS plugin) and the registry package's runtime dependencies: its
// node_modules links to them, as an install would have put them there.
const TOOLCHAIN = path.resolve(PACKAGE, "../../examples/angular/node_modules");
const RUNTIME = path.join(PACKAGE, "node_modules");
const NAMESPACE = "@fragiola";

type RegistryFile = { path: string; type: string; target?: string };
type RegistryItem = {
    name: string;
    dependencies?: string[];
    devDependencies?: string[];
    files?: Array<RegistryFile & { content?: string }>;
};

function json(value: unknown): string {
    return `${JSON.stringify(value, null, 4)}\n`;
}

function listen(server: Server): Promise<number> {
    return new Promise((resolve) => {
        server.listen(0, "127.0.0.1", () =>
            resolve((server.address() as AddressInfo).port),
        );
    });
}

function run(
    command: string,
    args: string[],
    env: NodeJS.ProcessEnv,
    cwd?: string,
): Promise<{ code: number | null; output: string }> {
    return new Promise((resolve) => {
        const child = spawn(command, args, {
            env,
            cwd,
            stdio: ["ignore", "pipe", "pipe"],
        });
        let output = "";
        child.stdout.on("data", (chunk) => {
            output += chunk;
        });
        child.stderr.on("data", (chunk) => {
            output += chunk;
        });
        child.on("close", (code) => resolve({ code, output }));
    });
}

async function snapshot(dir: string): Promise<Map<string, string>> {
    const result = new Map<string, string>();
    async function walk(current: string) {
        for (const entry of await readdir(current, { withFileTypes: true })) {
            if (["node_modules", "dist", ".angular"].includes(entry.name))
                continue;
            const full = path.join(current, entry.name);
            if (entry.isDirectory()) await walk(full);
            else {
                const hash = createHash("sha256")
                    .update(await readFile(full))
                    .digest("hex");
                result.set(
                    path.relative(dir, full).split(path.sep).join("/"),
                    hash,
                );
            }
        }
    }
    await walk(dir);
    return result;
}

const IMPORT = /(?:from\s+|import\s*\(\s*|import\s+)["']([^"']+)["']/g;
const aliased = (source: string) =>
    [...source.matchAll(IMPORT)]
        .map(([, specifier]) => specifier ?? "")
        .filter((specifier) => specifier.startsWith("#/"));

// The npm packages the items name and the toolchain, linked into the project
// from where the workspace installed them.
async function linkPackages(dir: string, names: string[]): Promise<string[]> {
    const missing: string[] = [];
    for (const name of names) {
        const from = [TOOLCHAIN, RUNTIME]
            .map((root) => path.join(root, name))
            .find((candidate) => existsSync(candidate));
        if (!from) {
            missing.push(name);
            continue;
        }
        const to = path.join(dir, "node_modules", name);
        await mkdir(path.dirname(to), { recursive: true });
        await symlink(from, to, "dir");
    }
    return missing;
}

const TOOLS = [
    "@angular/build",
    "@angular/cli",
    "@angular/compiler-cli",
    "@tailwindcss/postcss",
    "postcss",
    "tailwindcss",
    "typescript",
];

// What `ng new` (Angular 22) writes for a standalone, zoneless app with
// Tailwind CSS, trimmed to what a build reads; plus the one path mapping
// the registry's `#/` imports need (`"#/*": ["./src/*"]`: `fragiola add`
// writes the files under src/, as shadcn does), as fragiola.com's
// installation page says.
async function scaffold(
    dir: string,
    dependencies: Record<string, string>,
): Promise<void> {
    const files: Record<string, string> = {
        "package.json": json({
            name: "smoke-angular",
            private: true,
            type: "module",
            scripts: { build: "ng build" },
            dependencies,
            devDependencies: Object.fromEntries(
                TOOLS.map((name) => [name, "*"]),
            ),
        }),
        "angular.json": json({
            $schema: "./node_modules/@angular/cli/lib/config/schema.json",
            version: 1,
            cli: { analytics: false },
            newProjectRoot: "projects",
            projects: {
                "smoke-angular": {
                    projectType: "application",
                    root: "",
                    sourceRoot: "src",
                    prefix: "app",
                    architect: {
                        build: {
                            builder: "@angular/build:application",
                            options: {
                                browser: "src/main.ts",
                                tsConfig: "tsconfig.app.json",
                                styles: ["src/styles.css"],
                            },
                            configurations: {
                                production: { outputHashing: "all" },
                            },
                            defaultConfiguration: "production",
                        },
                    },
                },
            },
        }),
        "tsconfig.json": json({
            compileOnSave: false,
            compilerOptions: {
                strict: true,
                noImplicitOverride: true,
                noPropertyAccessFromIndexSignature: true,
                noImplicitReturns: true,
                noFallthroughCasesInSwitch: true,
                skipLibCheck: true,
                isolatedModules: true,
                experimentalDecorators: true,
                target: "ES2022",
                module: "preserve",
                paths: { "#/*": ["./src/*"] },
            },
            angularCompilerOptions: {
                enableI18nLegacyMessageIdFormat: false,
                strictInjectionParameters: true,
                strictInputAccessModifiers: true,
                strictTemplates: true,
            },
            files: [],
            references: [{ path: "./tsconfig.app.json" }],
        }),
        "tsconfig.app.json": json({
            extends: "./tsconfig.json",
            compilerOptions: { outDir: "./out-tsc/app", types: [] },
            include: ["src/**/*.ts"],
        }),
        ".postcssrc.json": json({
            plugins: { "@tailwindcss/postcss": {} },
        }),
        "src/index.html":
            '<!doctype html>\n<html lang="en">\n<head>\n  <meta charset="utf-8">\n  <title>Smoke</title>\n  <base href="/">\n</head>\n<body>\n  <app-root></app-root>\n</body>\n</html>\n',
        "src/main.ts":
            'import { bootstrapApplication } from "@angular/platform-browser";\nimport { App } from "./app/app";\n\nbootstrapApplication(App).catch((err) => console.error(err));\n',
        "src/app/app.ts":
            'import { Component } from "@angular/core";\n\n@Component({ selector: "app-root", template: "<h1>Smoke</h1>" })\nexport class App {}\n',
        "src/styles.css": '@import "tailwindcss";\n',
    };
    for (const [file, content] of Object.entries(files)) {
        await mkdir(path.dirname(path.join(dir, file)), { recursive: true });
        await writeFile(path.join(dir, file), content, "utf-8");
    }
}

// The slice of fragiola.com's agent index (fragiola/cli docs/agent-index.md)
// `fragiola add` reads: the registry and its frameworks.
function agentIndex(): unknown {
    return {
        version: 1,
        site: "Fragiola (smoke)",
        overview: "The Angular registry smoke test's local site.",
        registry: {
            namespace: NAMESPACE,
            index: "/r/index.json",
            item: "/r/{name}.json",
            componentsJson: { [NAMESPACE]: { url: "/r/{name}.json" } },
            frameworks: [
                {
                    framework: "react",
                    default: true,
                    index: "/r/index.json",
                    item: "/r/{name}.json",
                    command: "npx shadcn@latest add {namespace}/{name}",
                },
                {
                    framework: ANGULAR.name,
                    default: false,
                    index: `/r/${ANGULAR.name}/index.json`,
                    item: `/r/${ANGULAR.name}/{name}.json`,
                    command: ANGULAR.command,
                },
            ],
        },
        projects: [],
    };
}

export async function smokeAngular(keep: boolean): Promise<boolean> {
    const index = JSON.parse(
        await readFile(path.join(SERVED, "index.json"), "utf-8"),
    ) as { items: RegistryItem[] };
    const items = index.items;

    // The site `fragiola add` reads (FRAGIOLA_URL): the agent index and the
    // Angular registry, nothing else.
    const missing: string[] = [];
    const external: string[] = [];
    const site = createServer(async (req, res) => {
        const url = new URL(req.url ?? "/", "http://localhost");
        if (url.pathname === "/agents/index.json") {
            res.writeHead(200, { "content-type": "application/json" }).end(
                JSON.stringify(agentIndex()),
            );
            return;
        }
        const prefix = `/r/${ANGULAR.name}/`;
        const name = url.pathname.slice(prefix.length);
        try {
            if (!url.pathname.startsWith(prefix) || name.includes("/"))
                throw new Error();
            const body = await readFile(path.join(SERVED, name));
            res.writeHead(200, { "content-type": "application/json" }).end(
                body,
            );
        } catch {
            missing.push(url.pathname);
            res.writeHead(404).end();
        }
    });
    const proxy = createServer((req, res) => {
        external.push(req.url ?? "?");
        res.writeHead(403).end();
    });
    proxy.on("connect", (req, socket) => {
        socket.on("error", () => {});
        external.push(`https://${req.url}`);
        socket.end("HTTP/1.1 403 Forbidden\r\n\r\n");
    });
    const siteUrl = `http://127.0.0.1:${await listen(site)}`;
    const proxyUrl = `http://127.0.0.1:${await listen(proxy)}`;

    // ~/.cache, not the system temp dir: the project links a full toolchain
    // and /tmp may be a small tmpfs.
    const cache = path.join(homedir(), ".cache");
    await mkdir(cache, { recursive: true });
    const workspace = await mkdtemp(
        path.join(cache, "fragiola-smoke-angular-"),
    );
    const dir = path.join(workspace, "project");
    const npmLog = path.join(workspace, "npm.log");
    const problems: string[] = [];

    try {
        const npm = [
            ...new Set(
                items.flatMap((item) => [
                    ...(item.dependencies ?? []),
                    ...(item.devDependencies ?? []),
                ]),
            ),
        ];
        const pinned = npm.filter(
            (dep) => splitDependency(dep).range !== undefined,
        );
        const dependencies: Record<string, string> = {
            "@angular/common": "*",
            "@angular/compiler": "*",
            "@angular/core": "*",
            "@angular/platform-browser": "*",
            rxjs: "*",
        };
        for (const dep of npm) {
            const { name, range } = splitDependency(dep);
            dependencies[name] = range ?? "*";
        }
        await scaffold(dir, dependencies);

        // A stub package manager records what the CLI asks to install
        // (nothing: the project declares every package), as in the React and
        // Vue smokes.
        const bin = path.join(workspace, "bin");
        await mkdir(bin, { recursive: true });
        await writeFile(npmLog, "", "utf-8");
        for (const name of ["npm", "pnpm", "yarn", "bun"]) {
            await writeFile(
                path.join(bin, name),
                `#!/bin/sh\nprintf '%s\\n' "$*" >> "${npmLog}"\n`,
                "utf-8",
            );
            await chmod(path.join(bin, name), 0o755);
        }
        const env: NodeJS.ProcessEnv = { ...process.env, CI: "1" };
        for (const key of Object.keys(env)) {
            if (/^(https?|all|no)_proxy$/i.test(key)) delete env[key];
        }
        Object.assign(env, {
            FRAGIOLA_URL: siteUrl,
            // Node's fetch honours the proxy variables only with this
            NODE_USE_ENV_PROXY: "1",
            HTTP_PROXY: proxyUrl,
            HTTPS_PROXY: proxyUrl,
            http_proxy: proxyUrl,
            https_proxy: proxyUrl,
            NO_PROXY: "127.0.0.1,localhost",
            no_proxy: "127.0.0.1,localhost",
            PATH: `${bin}${path.delimiter}${process.env.PATH ?? ""}`,
        });

        const before = await snapshot(dir);
        const added = await run(
            CLI,
            ["add", "--cwd", dir, ...items.map((item) => item.name)],
            env,
        );
        const after = await snapshot(dir);
        const created = [...after.keys()].filter((file) => !before.has(file));
        const touched = [...before.keys()].filter(
            (file) =>
                after.get(file) !== before.get(file) &&
                // The CLI merges the items' CSS into the Tailwind file.
                file !== "src/styles.css",
        );

        // Where a file lands: `fragiola add` writes a target under src/
        // (`components/ui/…` → src/components/ui/…, where `#/components`
        // points), and a `~/` target at the project root.
        const expected = new Map<string, { content: string }>();
        for (const item of items) {
            const built = JSON.parse(
                await readFile(path.join(SERVED, `${item.name}.json`), "utf-8"),
            ) as RegistryItem;
            for (const file of built.files ?? []) {
                if (!file.target) {
                    problems.push(`${item.name}: ${file.path} has no target`);
                    continue;
                }
                const target = file.target;
                expected.set(
                    target.startsWith("~/") ? target.slice(2) : `src/${target}`,
                    { content: file.content ?? "" },
                );
            }
        }
        expected.set("components.json", { content: "" });
        for (const file of created.filter((f) => !expected.has(f)))
            problems.push(`unexpected file: ${file}`);
        for (const file of [...expected.keys()].filter((f) => !after.has(f)))
            problems.push(`missing file: ${file}`);
        for (const file of touched)
            problems.push(`modified scaffold file: ${file}`);
        // The registry's `#/` imports are the project's own aliases: they
        // must survive as they were.
        for (const [file, { content }] of expected) {
            if (!after.has(file) || !file.endsWith(".ts")) continue;
            const installed = aliased(
                await readFile(path.join(dir, file), "utf-8"),
            );
            aliased(content).forEach((specifier, i) => {
                if (installed[i] !== specifier)
                    problems.push(
                        `rewritten import: ${file}: "${specifier}" became "${installed[i]}"`,
                    );
            });
        }
        if (added.code !== 0)
            problems.push(`fragiola add exited with ${added.code}`);
        for (const url of external) problems.push(`external request: ${url}`);
        for (const url of missing) problems.push(`registry 404: ${url}`);
        const installs = (await readFile(npmLog, "utf-8"))
            .split("\n")
            .filter(Boolean)
            .flatMap((line) => line.split(" ").filter((w) => /@\d|\^/.test(w)));
        for (const dep of installs.filter((d) => !pinned.includes(d)))
            problems.push(`unexpected install: ${dep}`);

        // The installed project builds: `ng build` compiles every installed
        // file (tsconfig.app.json includes src/**, strict templates) and
        // bundles the stylesheets the installation page imports.
        if (!problems.length) {
            const unlinked = await linkPackages(dir, [
                ...Object.keys(dependencies),
                ...TOOLS,
            ]);
            for (const name of unlinked)
                problems.push(`no installed copy of ${name} to link`);
            const stylesheets = created.filter(
                (file) =>
                    file.endsWith(".css") && file.startsWith("src/styles/"),
            );
            // global.css brings Tailwind itself (its first line), so the
            // entry imports it instead of `tailwindcss`.
            const css = await readFile(
                path.join(dir, "src/styles.css"),
                "utf-8",
            );
            await writeFile(
                path.join(dir, "src/styles.css"),
                [
                    ...stylesheets.map(
                        (file) =>
                            `@import "./${path.posix.relative("src", file)}";`,
                    ),
                    css.replace('@import "tailwindcss";\n', ""),
                ].join("\n"),
                "utf-8",
            );
            const build = await run(
                path.join(TOOLCHAIN, ".bin", "ng"),
                ["build"],
                { ...process.env, NG_CLI_ANALYTICS: "false", CI: "1" },
                dir,
            );
            if (build.code !== 0)
                problems.push(
                    `ng build failed:\n${build.output.replace(/^/gm, "    | ")}`,
                );
        }

        if (problems.length) {
            console.log(
                [
                    "✗ angular: Angular 22 (ng new) with Tailwind",
                    ...problems.map((problem) => `    ${problem}`),
                    ...(added.code !== 0
                        ? [added.output.replace(/^/gm, "    | ")]
                        : []),
                ].join("\n"),
            );
            return false;
        }
        console.log(
            `✓ angular: Angular 22 (ng new) with Tailwind: ${items.length} items, ${created.length} files, no external requests; ng build passes`,
        );
        return true;
    } finally {
        site.close();
        proxy.close();
        if (keep) console.log(`\nProject kept in ${dir}`);
        else await rm(workspace, { recursive: true, force: true });
    }
}
