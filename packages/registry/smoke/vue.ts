// Registry smoke test, Vue: install every Vue item (r/vue/, built from
// registry/frameworks/vue/registry.json) with the real shadcn-vue CLI into a
// throwaway Vite + Vue project with src/, offline, then check where every file
// landed and that its imports survived, and build and typecheck the project.
// `pnpm registry:smoke --framework vue`; see smoke/README.md.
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
const VUE = findFramework("vue");
const SERVED = path.join(PACKAGE, "dist", "r", frameworkOutputDir(VUE));
const CLI = path.join(PACKAGE, "node_modules", ".bin", "shadcn-vue");
// The project builds with the Vue embed app's toolchain (Vite, the Vue
// plugin, Tailwind, vue-tsc on TypeScript 6.0) and the registry package's
// runtime dependencies: its node_modules links to them, as an install would
// have put them there.
const TOOLCHAIN = path.resolve(PACKAGE, "../../examples/vue/node_modules");
const RUNTIME = path.join(PACKAGE, "node_modules");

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
            if (entry.name === "node_modules" || entry.name === "dist")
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
        .filter((specifier) => specifier.startsWith("@/"));

// The CLI's own package and the npm packages the items name, linked into the
// project from where the workspace installed them.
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
    await mkdir(path.join(dir, "node_modules", ".bin"), { recursive: true });
    for (const bin of ["vite", "vue-tsc"]) {
        await symlink(
            path.join(TOOLCHAIN, ".bin", bin),
            path.join(dir, "node_modules", ".bin", bin),
        );
    }
    return missing;
}

async function scaffold(
    dir: string,
    registryUrl: string,
    dependencies: Record<string, string>,
): Promise<void> {
    const files: Record<string, string> = {
        "package.json": json({
            name: "smoke-vue",
            private: true,
            type: "module",
            dependencies,
            devDependencies: {
                "@tailwindcss/vite": "*",
                "@vitejs/plugin-vue": "*",
                tailwindcss: "*",
                typescript: "*",
                vite: "*",
                "vue-tsc": "*",
            },
        }),
        "tsconfig.json": json({
            compilerOptions: {
                target: "ES2022",
                module: "ESNext",
                moduleResolution: "bundler",
                lib: ["ES2022", "DOM", "DOM.Iterable"],
                jsx: "preserve",
                strict: true,
                noEmit: true,
                skipLibCheck: true,
                verbatimModuleSyntax: true,
                types: ["vite/client"],
                paths: { "@/*": ["./src/*"] },
            },
            include: ["src/**/*.ts", "src/**/*.vue"],
        }),
        "vite.config.ts":
            'import { fileURLToPath } from "node:url";\nimport tailwindcss from "@tailwindcss/vite";\nimport vue from "@vitejs/plugin-vue";\nimport { defineConfig } from "vite";\n\nexport default defineConfig({\n    plugins: [vue(), tailwindcss()],\n    resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },\n});\n',
        "index.html":
            '<!doctype html>\n<html lang="en">\n<body><div id="app"></div><script type="module" src="/src/main.ts"></script></body>\n</html>\n',
        "src/main.ts": 'import "./style.css";\n',
        "src/style.css": '@import "tailwindcss";\n',
        "src/env.d.ts":
            '/// <reference types="vite/client" />\ndeclare module "*.vue" {\n    import type { DefineComponent } from "vue";\n    const component: DefineComponent;\n    export default component;\n}\n',
        "components.json": json({
            $schema: "https://shadcn-vue.com/schema.json",
            style: "new-york",
            typescript: true,
            tailwind: {
                config: "",
                css: "src/style.css",
                // Empty on purpose, as in the React smoke: a base colour
                // fetches shadcn-vue's own colours, unrelated to this registry.
                baseColor: "",
                cssVariables: true,
                prefix: "",
            },
            aliases: {
                components: "@/components",
                composables: "@/composables",
                utils: "@/lib/utils",
                ui: "@/components/ui",
                lib: "@/lib",
            },
            registries: {
                "@fragiola": `${registryUrl}/r/{name}.json`,
            },
        }),
    };
    for (const [file, content] of Object.entries(files)) {
        await mkdir(path.dirname(path.join(dir, file)), { recursive: true });
        await writeFile(path.join(dir, file), content, "utf-8");
    }
}

export async function smokeVue(keep: boolean): Promise<boolean> {
    const index = JSON.parse(
        await readFile(path.join(SERVED, "index.json"), "utf-8"),
    ) as { items: RegistryItem[] };
    const items = index.items;
    if (!items.length) {
        console.log("✓ vue: no items yet");
        return true;
    }

    const missing: string[] = [];
    const external: string[] = [];
    const registry = createServer(async (req, res) => {
        const url = new URL(req.url ?? "/", "http://localhost");
        const name = url.pathname.replace(/^\/r\//, "");
        // The CLI reads its own registry's icon map before it transforms
        // any file (shadcn-vue 2.9: getRegistryIcons, on every add), and the
        // project needs none: REGISTRY_URL (below) points it here, where it
        // is empty, so the run stays offline.
        if (url.pathname === "/shadcn-vue/icons/index.json") {
            res.writeHead(200, { "content-type": "application/json" }).end(
                "{}",
            );
            return;
        }
        try {
            if (!url.pathname.startsWith("/r/") || name.includes("/"))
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
        // A client that drops the refused tunnel must not crash the run.
        socket.on("error", () => {});
        external.push(`https://${req.url}`);
        socket.end("HTTP/1.1 403 Forbidden\r\n\r\n");
    });
    const registryUrl = `http://127.0.0.1:${await listen(registry)}`;
    const proxyUrl = `http://127.0.0.1:${await listen(proxy)}`;

    // ~/.cache, not the system temp dir: the project links a full toolchain
    // and /tmp may be a small tmpfs.
    const cache = path.join(homedir(), ".cache");
    await mkdir(cache, { recursive: true });
    const workspace = await mkdtemp(path.join(cache, "fragiola-smoke-vue-"));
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
        const dependencies: Record<string, string> = { vue: "*" };
        for (const dep of npm) {
            const { name, range } = splitDependency(dep);
            dependencies[name] = range ?? "*";
        }
        await scaffold(dir, registryUrl, dependencies);

        // A stub npm records what the CLI asks to install (the pinned
        // ranges, nothing else), as in the React smoke.
        const bin = path.join(workspace, "bin");
        await mkdir(bin, { recursive: true });
        await writeFile(npmLog, "", "utf-8");
        // The CLI runs the package manager through tinyexec, which puts the
        // project's node_modules/.bin and Node's own folder (where setup-node
        // and fnm keep the real npm) ahead of PATH: the stubs go in the
        // project's node_modules/.bin too, which comes first.
        const projectBin = path.join(dir, "node_modules", ".bin");
        await mkdir(projectBin, { recursive: true });
        for (const folder of [bin, projectBin]) {
            for (const name of ["npm", "pnpm", "yarn", "bun"]) {
                await writeFile(
                    path.join(folder, name),
                    `#!/bin/sh\nprintf '%s\\n' "$*" >> "${npmLog}"\n`,
                    "utf-8",
                );
                await chmod(path.join(folder, name), 0o755);
            }
        }
        const env: NodeJS.ProcessEnv = { ...process.env, CI: "1" };
        for (const key of Object.keys(env)) {
            if (/^(https?|all|no)_proxy$/i.test(key)) delete env[key];
        }
        Object.assign(env, {
            HTTP_PROXY: proxyUrl,
            HTTPS_PROXY: proxyUrl,
            http_proxy: proxyUrl,
            https_proxy: proxyUrl,
            NO_PROXY: "127.0.0.1,localhost",
            no_proxy: "127.0.0.1,localhost",
            REGISTRY_URL: `${registryUrl}/shadcn-vue`,
            PATH: `${bin}${path.delimiter}${process.env.PATH ?? ""}`,
        });

        const before = await snapshot(dir);
        const added = await run(
            CLI,
            [
                "add",
                "--cwd",
                dir,
                "--yes",
                ...items.map((item) => `@fragiola/${item.name}`),
            ],
            env,
        );
        const after = await snapshot(dir);
        const created = [...after.keys()].filter((file) => !before.has(file));
        const touched = [...before.keys()].filter(
            (file) =>
                after.get(file) !== before.get(file) &&
                // The CLI records the registry, and adds an item's
                // stylesheet to the CSS entry.
                !["components.json", "src/style.css"].includes(file),
        );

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
                // A file at the project root (`~/public/popout.html`,
                // architecture §5 "Files at the project root") lands there,
                // outside src/, as in React's scaffolds.
                expected.set(
                    file.target.startsWith("~/")
                        ? file.target.slice(2)
                        : `src/${file.target}`,
                    {
                        content: file.content ?? "",
                    },
                );
            }
        }
        for (const file of created.filter((f) => !expected.has(f)))
            problems.push(`unexpected file: ${file}`);
        for (const file of [...expected.keys()].filter((f) => !after.has(f)))
            problems.push(`missing file: ${file}`);
        for (const file of touched)
            problems.push(`modified scaffold file: ${file}`);
        // shadcn-vue re-resolves alias imports after writing and may pick
        // another file with the same basename: the emitted imports must
        // survive as they were.
        for (const [file, { content }] of expected) {
            if (!after.has(file) || !/\.(?:ts|vue)$/.test(file)) continue;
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
            problems.push(`shadcn-vue exited with ${added.code}`);
        for (const url of external) problems.push(`external request: ${url}`);
        for (const url of missing) problems.push(`registry 404: ${url}`);
        const installs = (await readFile(npmLog, "utf-8"))
            .split("\n")
            .filter(Boolean)
            .flatMap((line) => line.split(" ").filter((w) => /@\d|\^/.test(w)));
        for (const dep of installs.filter((d) => !pinned.includes(d)))
            problems.push(`unexpected install: ${dep}`);

        // The installed project builds: every installed module imported once,
        // then vue-tsc and vite build.
        if (!problems.length) {
            const unlinked = await linkPackages(dir, [
                ...Object.keys(dependencies),
                "@tailwindcss/vite",
                "@vitejs/plugin-vue",
                "tailwindcss",
                "typescript",
                "vite",
                "vue-tsc",
            ]);
            for (const name of unlinked)
                problems.push(`no installed copy of ${name} to link`);
            const modules = created.filter(
                (file) => /\.(?:ts|vue)$/.test(file) && !file.endsWith(".d.ts"),
            );
            const stylesheets = created.filter((file) => file.endsWith(".css"));
            await writeFile(
                path.join(dir, "src/main.ts"),
                [
                    'import "./style.css";',
                    ...stylesheets.map(
                        (file) =>
                            `import "./${path.posix.relative("src", file)}";`,
                    ),
                    ...modules.map(
                        (file, i) =>
                            `import * as m${i} from "@/${path.posix.relative("src", file).replace(/\.ts$/, "")}";`,
                    ),
                    `console.log(${modules.map((_, i) => `m${i}`).join(", ")});`,
                    "",
                ].join("\n"),
                "utf-8",
            );
            const typecheck = await run(
                path.join(dir, "node_modules/.bin/vue-tsc"),
                ["--noEmit", "-p", "tsconfig.json"],
                process.env,
                dir,
            );
            if (typecheck.code !== 0)
                problems.push(
                    `vue-tsc failed:\n${typecheck.output.replace(/^/gm, "    | ")}`,
                );
            const build = await run(
                path.join(dir, "node_modules/.bin/vite"),
                ["build", "--logLevel", "warn"],
                process.env,
                dir,
            );
            if (build.code !== 0)
                problems.push(
                    `vite build failed:\n${build.output.replace(/^/gm, "    | ")}`,
                );
        }

        if (problems.length) {
            console.log(
                [
                    "✗ vue: Vite + Vue with src/",
                    ...problems.map((problem) => `    ${problem}`),
                    ...(added.code !== 0
                        ? [added.output.replace(/^/gm, "    | ")]
                        : []),
                ].join("\n"),
            );
            return false;
        }
        console.log(
            `✓ vue: Vite + Vue with src/: ${items.length} items, ${created.length} files, no external requests; vue-tsc and vite build pass`,
        );
        return true;
    } finally {
        registry.close();
        proxy.close();
        if (keep) console.log(`\nProject kept in ${dir}`);
        else await rm(workspace, { recursive: true, force: true });
    }
}
