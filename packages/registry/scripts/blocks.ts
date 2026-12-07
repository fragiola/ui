import { BASE_PACKAGES, PRIMITIVES_BACKED } from "../bases.ts";
import { importSpecifiers, packageOf } from "./base-imports.ts";

// The blocks guard (tests/blocks.test.ts, docs/architecture.md §5 "Blocks"):
// a block is a composition of registry items, installed to
// components/blocks/<name>/ and the same files on every base.
//
// - An item with a file under registry/blocks/ is a `registry:block`, and a
//   `registry:block` ships only files under registry/blocks/<its name>/,
//   its entry `<name>.tsx` first. Its `.tsx` files are
//   `registry:component`, a `.ts` file `registry:lib` (any other file
//   `registry:file`), each targeting
//   `@components/blocks/<name>/<the same path>` (where the `#/blocks/` alias
//   lands, scripts/build-registry.ts).
// - A block file is shared: no copy under registry/bases/, never on the
//   primitives-backed list, and it imports no base library and not
//   `@fragiola/primitives-react`: it composes the registry's own components
//   through `#/`, which give it the base.
// - It imports other files of its block, or of a block it depends on,
//   through `#/blocks/<name>/…`, never a relative path: the alias is what
//   the build rewrites, the manifest reads and the reader's project resolves.
// - Every file in a block's folder is shipped by its item.
// - The entry exports exactly one thing, the block's component, named after
//   the item in PascalCase (`authentication-01` → `Authentication01`).
//
// Vue (frameworks.ts) holds its blocks to the same rules in its own terms:
// the entry is `<name>.vue`, every `.vue` file a `registry:component`, a
// target the path shadcn-vue writes (`components/blocks/<name>/…`, no
// placeholder), the SFC its file's one default export, and Fragiola
// Primitives' Vue package refused like React's.
//
// Angular holds them the same way: the entry is `<name>.ts`, a `.ts` file
// that declares a `@Component` a `registry:component` and any other `.ts` a
// `registry:lib`, targets as Vue's, the entry exporting the one component
// class named like React's (`Authentication01`), and Fragiola Primitives'
// Angular package refused.
//
// Pure: the test feeds it the registry's items and files, and planted ones.
// Erasable syntax only (Node type stripping).

export type BlockItem = {
    name: string;
    type: string;
    files?: { path: string; type: string; target?: string }[];
};

export type BlockInput = {
    items: BlockItem[];
    /** Every registry file, by its path under registry/ (`blocks/x/x.tsx`). */
    files: Map<string, string>;
    /** The primitives-backed list (default: bases.ts's). */
    primitivesBacked?: { file: string }[];
    /** The framework whose manifest and files these are (default: React). */
    framework?: "react" | "vue" | "angular";
};

/** What a block looks like in each framework: its entry, component files and targets. */
const SHAPES = {
    react: {
        component: ".tsx",
        target: "@components/blocks/",
        primitives: "@fragiola/primitives-react",
    },
    vue: {
        component: ".vue",
        target: "components/blocks/",
        primitives: "@fragiola/primitives-vue",
    },
    angular: {
        component: ".ts",
        target: "components/blocks/",
        primitives: "@fragiola/primitives-angular",
    },
} as const;

const BLOCKS = "registry/blocks/";

/** `authentication-01` → `Authentication01`. */
export function blockComponentName(name: string): string {
    return name
        .split("-")
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join("");
}

/** The names a source exports, `export default` as `default`. */
export function exportedNames(source: string): string[] {
    const names: string[] = [];
    for (const [, name = ""] of source.matchAll(
        /^export\s+(?:declare\s+)?(?:async\s+)?(?:function\*?|const|let|var|class|type|interface|enum)\s+([A-Za-z_$][\w$]*)/gm,
    )) {
        names.push(name);
    }
    if (/^export\s+default\b/m.test(source)) names.push("default");
    if (/^export\s*\*/m.test(source)) names.push("*");
    if (/^export\s*=/m.test(source)) names.push("=");
    for (const [, list = ""] of source.matchAll(/^export\s*\{([^}]*)\}/gm)) {
        for (const part of list.split(",")) {
            const name = part
                .trim()
                .split(/\s+as\s+/)
                .at(-1);
            if (name) names.push(name.replace(/^type\s+/, ""));
        }
    }
    return names;
}

/** A single-file component's `<script>` blocks, where its exports would be. */
function vueScript(source: string): string {
    return [...source.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)]
        .map(([, body]) => body ?? "")
        .join("\n");
}

function code(source: string): string {
    return source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
}

export function blockProblems({
    items,
    files,
    primitivesBacked = PRIMITIVES_BACKED,
    framework = "react",
}: BlockInput): string[] {
    const problems: string[] = [];
    const shape = SHAPES[framework];

    for (const item of items) {
        const shipped = item.files ?? [];
        const inBlocks = shipped.filter((file) => file.path.startsWith(BLOCKS));
        if (item.type !== "registry:block") {
            for (const file of inBlocks) {
                problems.push(
                    `${item.name} ships ${file.path} but is a ${item.type}, not a registry:block`,
                );
            }
            continue;
        }
        const folder = `${BLOCKS}${item.name}/`;
        const entry = `${folder}${item.name}${shape.component}`;
        if (shipped[0]?.path !== entry) {
            problems.push(`${item.name}: its first file is not ${entry}`);
        }
        for (const file of shipped) {
            if (!file.path.startsWith(folder)) {
                problems.push(
                    `${item.name} ships ${file.path}, outside ${folder}`,
                );
                continue;
            }
            const rest = file.path.slice(BLOCKS.length);
            const types =
                framework === "angular" && file.path.endsWith(".ts")
                    ? /@Component\(/.test(
                          code(
                              files.get(file.path.slice("registry/".length)) ??
                                  "",
                          ),
                      )
                        ? ["registry:component"]
                        : ["registry:lib"]
                    : file.path.endsWith(shape.component)
                      ? ["registry:component"]
                      : file.path.endsWith(".ts")
                        ? ["registry:lib"]
                        : ["registry:file"];
            if (!types.includes(file.type)) {
                problems.push(
                    `${item.name}: ${file.path} is a ${file.type}, not a ${types.join(" or ")}`,
                );
            }
            if (file.target !== `${shape.target}${rest}`) {
                problems.push(
                    `${item.name}: ${file.path} targets ${file.target ?? "nothing"}, not ${shape.target}${rest}`,
                );
            }
        }
        const source = files.get(entry.slice("registry/".length));
        if (source !== undefined && framework === "vue") {
            if (
                /^\s*export\s+(?!default\b|type\b|interface\b)/m.test(
                    vueScript(code(source)),
                )
            ) {
                problems.push(
                    `${entry} exports a name: a Vue block is its SFC, the file's one default export`,
                );
            }
        } else if (source !== undefined) {
            const exported = exportedNames(code(source));
            const expected = blockComponentName(item.name);
            if (exported.length !== 1 || exported[0] !== expected) {
                problems.push(
                    `${entry} exports ${exported.join(", ") || "nothing"}: a block exports one component, ${expected}`,
                );
            }
        }
    }

    const shippedPaths = new Set(
        items.flatMap((item) =>
            item.type === "registry:block"
                ? (item.files ?? []).map((file) => file.path)
                : [],
        ),
    );
    const listed = new Set(
        primitivesBacked.map((entry) => entry.file.replace(/^registry\//, "")),
    );
    for (const [relative, source] of files) {
        if (/^bases\/[^/]+\/blocks\//.test(relative)) {
            problems.push(
                `registry/${relative}: a block is shared, never a base's copy`,
            );
            continue;
        }
        if (!relative.startsWith("blocks/")) continue;
        if (!shippedPaths.has(`registry/${relative}`)) {
            problems.push(
                `registry/${relative} is in a block's folder but no block item ships it`,
            );
        }
        if (listed.has(relative)) {
            problems.push(
                `registry/${relative} is on the primitives-backed list: a block composes registry items instead`,
            );
        }
        for (const specifier of importSpecifiers(code(source))) {
            if (specifier.startsWith(".")) {
                problems.push(
                    `registry/${relative} imports "${specifier}": a block imports its files through #/blocks/<name>/…`,
                );
                continue;
            }
            const name = packageOf(specifier);
            if (BASE_PACKAGES.has(name) || name === shape.primitives) {
                problems.push(
                    `registry/${relative} imports ${name}: a block composes the registry's components (#/…), never a base library`,
                );
            }
        }
    }
    return problems;
}
