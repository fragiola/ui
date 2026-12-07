import { existsSync } from "node:fs";
import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import {
    baseFromEnv,
    resolveBaseFile,
} from "../../../packages/registry/bases.ts";
import { resolveFrameworkFile } from "../../../packages/registry/frameworks.ts";
import { exampleBlock } from "../src/meta/blocks.ts";
import { EXAMPLES } from "../src/meta/examples.ts";
import { LEVELS } from "../src/meta/gallery.ts";
import {
    blockFiles,
    blockOf,
    langOf,
    type RegistryItem,
    shownSource,
} from "./block-files.ts";
import { currentFramework, exampleApp } from "./example-apps.ts";

// Writes manifest.json next to a framework's built app (contract §5.3):
// every file an example shows, once, and one entry per example the app has a
// file for (examples/shared/src/meta/examples.ts lists them all; React has
// every one). Runs after `vite build`, into the same EMBED_OUT_DIR, in the
// app's folder (scripts/example-apps.ts). Runs with Node's own type
// stripping.
//
// The files are published verbatim, `#/` imports included (§6). What the
// reader has to install is derived from them, never listed by hand:
//
//   registry   the item that ships each `#/…` module the file imports, plus
//              a `palette-<name>` item for every palette class it uses —
//              written out, or built as `palette-${name}` from a list of
//              names, in which case every string literal naming a palette
//              counts
//   packages   every bare import except the framework itself
//
// An example is one file, except a block's: an example that imports a
// block (`#/components/blocks/<name>/…`) shows the block's files after its
// own, as installed, their imports in the example's `#/components/…` form
// (scripts/block-files.ts). Its requirements are still
// the example file's: the block's item, which pulls the rest.
//
// Every `level: "blocks"` example is a block of the Blocks page (contract
// v1.9 §5.3): it carries `block: { category, item }`, the category the
// prefix of its id, declared in examples/shared/src/meta/blocks.ts, and the item its id, a
// registry item.
//
// Anything that does not resolve fails the build: a `#/` import no item
// ships, a relative import, an unknown level, a docs link that is not
// base-free, a block of no declared category or of no registry item.
const APP = exampleApp(currentFramework());
const EXAMPLES_DIR = APP.examplesDir;
const REGISTRY = path.resolve(
    import.meta.dirname,
    "../../../packages/registry",
);
const BASE = baseFromEnv(process.env);
const OUT = path.resolve(APP.dir, process.env.EMBED_OUT_DIR ?? "dist");

/** The file the app builds a registry item's logical path from. */
const resolveFile = (logicalPath: string) =>
    APP.framework.default
        ? resolveBaseFile(REGISTRY, BASE, logicalPath)
        : resolveFrameworkFile(REGISTRY, APP.framework, logicalPath);

type RegistryJson = { items: RegistryItem[] };

const registry = JSON.parse(
    await readFile(path.join(REGISTRY, APP.registryManifest), "utf-8"),
) as RegistryJson;
const itemByFile = new Map(
    registry.items.flatMap((item) =>
        (item.files ?? []).map((file) => [file.path, item.name] as const),
    ),
);
const itemNames = new Set(registry.items.map((item) => item.name));

// `#/components/ui/select` is what the reader writes as
// `@/components/ui/select`; the registry ships it from `registry/ui/select`.
// Same mapping as the vite plugin: the file may be the base's or the
// framework's own copy (registry/bases/<base>/…,
// registry/frameworks/<framework>/…), but the item ships it by its logical
// path. Only a file an item of the app's framework ships counts.
function registryFile(specifier: string): string | undefined {
    const rest = specifier.replace(/^#\/(components\/)?/, "");
    // A Vue example names a block's entry with its extension
    // (`#/components/blocks/x/x.vue`), as Vue imports an SFC.
    for (const ext of ["", ".tsx", ".ts", "/index.tsx", "/index.ts"]) {
        const file = `registry/${rest}${ext}`;
        if (itemByFile.has(file) && existsSync(resolveFile(file))) return file;
    }
    return undefined;
}

const IMPORT = /(?:from\s+|import\s*\(\s*|import\s+)["']([^"']+)["']/g;
const PALETTE_CLASS = /\bpalette-([a-z]+(?:-[a-z]+)*)\b/g;
const STRING_LITERAL = /["'`]([a-z]+(?:-[a-z]+)*)["'`]/g;

function stripComments(source: string): string {
    return source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
}

function requirements(file: string, source: string) {
    const code = stripComments(source);
    const items = new Set<string>();
    const packages = new Set<string>();
    const blocks = new Set<string>();
    for (const [, specifier = ""] of code.matchAll(IMPORT)) {
        const block = blockOf(specifier);
        if (block) blocks.add(block);
        if (specifier.startsWith("#/")) {
            const shipped = registryFile(specifier);
            const item = shipped && itemByFile.get(shipped);
            if (!item) {
                throw new Error(
                    `${file}: "${specifier}" is not shipped by any registry item`,
                );
            }
            items.add(item);
        } else if (!specifier.startsWith(".")) {
            const name = specifier.startsWith("@")
                ? specifier.split("/").slice(0, 2).join("/")
                : (specifier.split("/")[0] ?? specifier);
            if (!APP.runtime.includes(name)) packages.add(name);
        } else {
            throw new Error(
                `${file}: relative import "${specifier}" — an example is one file`,
            );
        }
    }
    const names = [...code.matchAll(PALETTE_CLASS)].map(([, name]) => name);
    if (code.includes("palette-${")) {
        names.push(
            ...[...code.matchAll(STRING_LITERAL)].map(([, name]) => name),
        );
    }
    for (const name of names) {
        if (itemNames.has(`palette-${name}`)) items.add(`palette-${name}`);
    }
    return {
        registry: [...items].sort(),
        packages: [...packages].sort(),
        blocks: [...blocks],
    };
}

const levels = new Set<string>(LEVELS.map((level) => level.id));
const ids = new Set<string>();
const files: Record<string, { lang: string; content: string }> = {};

// The ids the app has a file for; React has one for every example.
const own = new Set(
    (await readdir(EXAMPLES_DIR))
        .filter(
            (file) =>
                file.endsWith(APP.extension) &&
                file !== `index${APP.extension}`,
        )
        .map((file) => file.slice(0, -APP.extension.length)),
);
for (const id of own) {
    if (!EXAMPLES.some((example) => example.id === id)) {
        throw new Error(
            `${APP.framework.name}: ${id}${APP.extension} is no example of examples/shared/src/meta/examples.ts`,
        );
    }
}
if (APP.framework.default) {
    for (const example of EXAMPLES) {
        if (!own.has(example.id)) {
            throw new Error(`react: no ${example.id}.tsx`);
        }
    }
}

const entries = await Promise.all(
    EXAMPLES.filter((example) => own.has(example.id)).map(async (meta) => {
        if (ids.has(meta.id)) throw new Error(`duplicate id "${meta.id}"`);
        ids.add(meta.id);
        if (!levels.has(meta.level)) {
            throw new Error(`${meta.id}: unknown level "${meta.level}"`);
        }
        if (!meta.docs.startsWith("/docs/")) {
            throw new Error(`${meta.id}: docs "${meta.docs}" is not /docs/…`);
        }
        const file = `${meta.id}${APP.extension}`;
        const content = await readFile(path.join(EXAMPLES_DIR, file), "utf-8");
        files[file] = { lang: APP.lang, content };
        const { blocks, ...needs } = requirements(file, content);
        const shown = [file];
        for (const block of blocks) {
            for (const { source, shown: as } of blockFiles(
                block,
                registry.items,
            )) {
                if (shown.includes(as)) continue;
                shown.push(as);
                files[as] = {
                    lang: langOf(as),
                    content: shownSource(
                        await readFile(resolveFile(source), "utf-8"),
                    ),
                };
            }
        }
        if (meta.level !== "blocks") {
            return { ...meta, files: shown, ...needs };
        }
        const block = exampleBlock(meta.id);
        if (!itemNames.has(block.item)) {
            throw new Error(
                `${meta.id}: a block, but the registry has no item "${block.item}"`,
            );
        }
        return { ...meta, files: shown, ...needs, block };
    }),
);

await writeFile(
    path.join(OUT, "manifest.json"),
    `${JSON.stringify({ files, examples: entries }, null, 4)}\n`,
);
console.log(
    `manifest.json (${APP.framework.name}): ${entries.length} examples → ${OUT}`,
);
