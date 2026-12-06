// The files a block example shows (contract §5.3: an example may show
// several files, entry first). An example renders a block by importing its
// entry, `#/components/blocks/<name>/<name>`; the code panel then shows the
// example, and after it every file of the block item — and of the blocks it
// depends on — under the path it is installed to
// (`components/blocks/<name>/…`, what scripts/build-registry.ts rewrites
// `#/blocks/` to). The block is the reader's code once installed, so the
// reader reads all of it, not only the line that mounts it.
//
// Pure, so tests/block-files.test.ts feeds it planted items.
// Runs with Node's own type stripping: erasable syntax only.

export type RegistryItem = {
    name: string;
    type?: string;
    registryDependencies?: string[];
    files?: Array<{ path: string }>;
};

const BLOCK_IMPORT =
    /^#\/(?:components\/)?blocks\/([a-z0-9]+(?:-[a-z0-9]+)*)\//;
const NAMESPACE = "@fragiola/";

/** The block an import names (`#/components/blocks/x/x` → `x`), if any. */
export function blockOf(specifier: string): string | undefined {
    return BLOCK_IMPORT.exec(specifier)?.[1];
}

/** `registry/blocks/x/data.ts` → `components/blocks/x/data.ts`. */
export function installedPath(file: string): string {
    if (!file.startsWith("registry/blocks/")) {
        throw new Error(`${file} is not a block file`);
    }
    return `components/${file.slice("registry/".length)}`;
}

/**
 * Every file of the block `name` and of the blocks it depends on, in order
 * (its own files as the item lists them, then each dependency's), as
 * `{ source, shown }`: the registry path to read and the path to show.
 */
export function blockFiles(
    name: string,
    items: RegistryItem[],
): Array<{ source: string; shown: string }> {
    const byName = new Map(items.map((item) => [item.name, item]));
    const seen = new Set<string>();
    const files: Array<{ source: string; shown: string }> = [];
    const visit = (current: string) => {
        if (seen.has(current)) return;
        seen.add(current);
        const item = byName.get(current);
        if (!item) throw new Error(`block "${current}" is not in the registry`);
        if (item.type !== "registry:block") {
            throw new Error(`"${current}" is a ${item.type}, not a block`);
        }
        for (const file of item.files ?? []) {
            files.push({ source: file.path, shown: installedPath(file.path) });
        }
        for (const dep of item.registryDependencies ?? []) {
            const depName = dep.startsWith(NAMESPACE)
                ? dep.slice(NAMESPACE.length)
                : undefined;
            if (depName && byName.get(depName)?.type === "registry:block") {
                visit(depName);
            }
        }
    };
    visit(name);
    return files;
}

// A block's files import the registry by its source layout (`#/ui/card`,
// `#/blocks/<name>/data`); installed, they import `@/components/ui/card`
// (scripts/build-registry.ts, ALIAS_REPLACEMENTS). The code panel shows
// them as installed, in the contract's `#/` for `@/` (§6), the way an
// example writes them: `#/components/ui/card`. `#/lib/`, `#/hooks/` and
// `#/styles/` install where their source name says.
// tests/block-files.test.ts keeps this list in step with the build's.
export const SHOWN_ALIASES: Array<{ from: string; to: string }> = [
    { from: "#/atoms/", to: "#/components/atoms/" },
    { from: "#/blocks/", to: "#/components/blocks/" },
    { from: "#/families/", to: "#/components/families/" },
    { from: "#/lib/", to: "#/lib/" },
    { from: "#/hooks/", to: "#/hooks/" },
    { from: "#/ui/", to: "#/components/ui/" },
    { from: "#/styles/", to: "#/styles/" },
];

/** A block file's source as the reader's copy imports, `#/` for `@/`. */
export function shownSource(source: string): string {
    let result = source;
    for (const { from, to } of SHOWN_ALIASES) {
        result = result.replaceAll(from, to);
    }
    return result;
}

/** The language of a shown file, by its extension. */
export function langOf(file: string): string {
    return file.slice(file.lastIndexOf(".") + 1);
}
