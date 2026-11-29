import { existsSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import {
    baseFromEnv,
    resolveBaseFile,
} from "../../../packages/registry/bases.ts";
import { exampleBlock } from "../../blocks.ts";
import { LEVELS } from "../../gallery.ts";
import { examples } from "../src/examples/index.ts";
import {
    blockFiles,
    blockOf,
    langOf,
    type RegistryItem,
    shownSource,
} from "./block-files.ts";

// Writes manifest.json next to the built app (contract §5.3): every file an
// example shows, once, and one entry per example. Runs after `vite build`,
// into the same EMBED_OUT_DIR. Runs with Node's own type stripping.
//
// The files are published verbatim, `#/` imports included (§6). What the
// reader has to install is derived from them, never listed by hand:
//
//   registry   the item that ships each `#/…` module the file imports, plus
//              a `palette-<name>` item for every palette class it uses —
//              written out, or built as `palette-${name}` from a list of
//              names, in which case every string literal naming a palette
//              counts
//   packages   every bare import except React itself
//
// An example is one file, except a block's: an example that imports a
// block (`#/components/blocks/<name>/…`) shows the block's files after its
// own, as installed, their imports in the example's `#/components/…` form
// (scripts/block-files.ts). Its requirements are still
// the example file's: the block's item, which pulls the rest.
//
// Every `level: "blocks"` example is a block of the Blocks page (contract
// v1.9 §5.3): it carries `block: { category, item }`, the category the
// prefix of its id, declared in examples/blocks.ts, and the item its id, a
// registry item.
//
// Anything that does not resolve fails the build: a `#/` import no item
// ships, a relative import, an unknown level, a docs link that is not
// base-free, a block of no declared category or of no registry item.
const APP = path.resolve(import.meta.dirname, "..");
const EXAMPLES_DIR = path.join(APP, "src", "examples");
const REGISTRY = path.resolve(APP, "../../packages/registry");
const BASE = baseFromEnv(process.env);
const OUT = path.resolve(APP, process.env.EMBED_OUT_DIR ?? "dist");

type RegistryJson = { items: RegistryItem[] };

const registry = JSON.parse(
    await readFile(path.join(REGISTRY, "registry.json"), "utf-8"),
) as RegistryJson;
const itemByFile = new Map(
    registry.items.flatMap((item) =>
        (item.files ?? []).map((file) => [file.path, item.name] as const),
    ),
);
const itemNames = new Set(registry.items.map((item) => item.name));

// `#/components/ui/select` is what the reader writes as
// `@/components/ui/select`; the registry ships it from `registry/ui/select`.
// Same mapping as the vite plugin: the file may be the base's own copy
// (registry/bases/<base>/…), but the item ships it by its logical path.
function registryFile(specifier: string): string | undefined {
    const rest = specifier.replace(/^#\/(components\/)?/, "");
    for (const ext of [".tsx", ".ts", "/index.tsx", "/index.ts"]) {
        const file = `registry/${rest}${ext}`;
        if (existsSync(resolveBaseFile(REGISTRY, BASE, file))) return file;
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
            if (name !== "react" && name !== "react-dom") packages.add(name);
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

const entries = await Promise.all(
    examples.map(async (example) => {
        const { load: _load, ...meta } = example;
        if (ids.has(meta.id)) throw new Error(`duplicate id "${meta.id}"`);
        ids.add(meta.id);
        if (!levels.has(meta.level)) {
            throw new Error(`${meta.id}: unknown level "${meta.level}"`);
        }
        if (!meta.docs.startsWith("/docs/")) {
            throw new Error(`${meta.id}: docs "${meta.docs}" is not /docs/…`);
        }
        const file = `${meta.id}.tsx`;
        const content = await readFile(path.join(EXAMPLES_DIR, file), "utf-8");
        files[file] = { lang: "tsx", content };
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
                        await readFile(
                            resolveBaseFile(REGISTRY, BASE, source),
                            "utf-8",
                        ),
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
console.log(`manifest.json: ${entries.length} examples → ${OUT}`);
