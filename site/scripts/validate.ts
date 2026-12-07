import { existsSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import type { Expression } from "estree";
import GithubSlugger from "github-slugger";
import type { Nodes, Root } from "mdast";
import { toString as textOf } from "mdast-util-to-string";
import remarkGfm from "remark-gfm";
import remarkMdx from "remark-mdx";
import remarkParse from "remark-parse";
import { unified } from "unified";
import { visit } from "unist-util-visit";
import { LineCounter, parseDocument, parse as parseYaml } from "yaml";

// Checks a site export against the contract (v1.10, ../www/CONTRACT.md) — the
// same things `www` checks on every build (§8), so a violation fails here,
// in this repo, instead of in the site's deploy:
//
//   project.json     contract version, frameworks, adapters, registry
//                    namespace ⇔ r/, the registry's frameworks and their
//                    commands (v1.10), repository, description length,
//                    keywords, the Create page, the Blocks page (v1.9), the
//                    bases' framework (v1.10)
//   docs/            config.json ⇔ files (and collapsible sections),
//                    frontmatter (and its lengths, the landing's title),
//                    vocabulary, props and nesting, code fences, links
//                    (pages, anchors, examples, hero actions), `<Example id>`,
//                    `<InstallCommand item>`, structure (no `#`, no skipped
//                    heading level, one `<Hero>`, image alt text)
//   examples.json    levels, themes
//   embed/<fw>/      index.html, noindex on every HTML file, manifest.json:
//                    ids, levels, files, docs links, registry items, blocks
//   r/               index ⇔ files, namespaced dependencies, duplicates
//   r/<fw>/          every framework but the first: the same items as r/,
//                    each listed once, every block's item (validateFrameworks)
//
// `validateExport(dir)` reads an export from disk; `validate(input)` takes
// it in memory, which is what the tests use. Both return the problems found,
// one line each; empty means the export is valid.
//
// v1.1 to v1.10 keep `"contract": 1` (CONTRACT.md, the changelog), so CONTRACT
// stays 1 while the rules are v1.10's: CONTRACT_REVISION. v1.4 adds sidebar
// icons, which this project does not use; v1.5 the adapters row; v1.6
// adds the Create page (`create` in project.json, embed/<fw>/create.html,
// the `/create` link), which it does; v1.7 reserves the `/ai` link (the
// site's AI agents docs), which the landing's Hero uses; v1.8 adds the
// bases (validateBases); v1.9 the Blocks page (`blocks` in project.json, a
// manifest example's `block`, the `/blocks` links), the same rules as www's
// checkBlocksPage, checkExampleBlock and checkBlocks; v1.10 a registry per
// framework (`registry.frameworks`, r/<framework>/: validateFrameworks) and
// the bases scoped to the first one, www's checkRegistryFrameworks,
// checkBasesFramework and checkFrameworkRegistries.
// v1.3 adds runtime messages only (overlay promotion, §5.4) — nothing in an
// export to check; `check:embeds` drives them in a real browser.

export const CONTRACT = 1;
export const CONTRACT_REVISION = "1.10";

/** v1.2: the lengths of titles, descriptions and keywords (§2, §3.2). */
export const LIMITS = {
    title: 60,
    description: { min: 50, max: 160 },
    keywords: { min: 1, max: 8, length: 40 },
} as const;

// ─── Shapes ─────────────────────────────────────────────────────────────────

export type ProjectJson = {
    contract: number;
    slug: string;
    title: string;
    description: string;
    frameworks: string[];
    defaultFramework: string;
    /** v1.5: the landing's adapters row (§2). */
    adapters?: string[];
    registry?: {
        namespace: string;
        /** v1.10: a registry per framework, the first at r/ (§2, §7). */
        frameworks?: Record<string, { command: string }>;
    };
    /** v1.1: the header and footer links. */
    repository?: string;
    /** v1.2: topics for the project's structured data only. */
    keywords?: string[];
    /** v1.6: a full-page tool served at /<slug>/create/ (§2). */
    create?: { title: string; description: string; framework: string };
    /** v1.8: the primitive libraries the components are offered on (§2). */
    bases?: {
        name: string;
        title: string;
        default?: boolean;
        /** v1.10: the registry's first framework, the only one with bases (§2). */
        framework?: string;
    }[];
    /** v1.9: a Blocks page served at /<slug>/blocks/ (§2). */
    blocks?: {
        title: string;
        description: string;
        categories: { id: string; title: string; description: string }[];
        featured: string[];
    };
};

/** v1.9: a manifest example that is a block of the Blocks page (§5.3). */
export type ManifestBlock = { category: string; item: string };

type ConfigPage =
    | { label: string; path: string }
    | { label: string; href: string; external: true };

export type DocsConfig = {
    sections: Array<{
        label: string;
        framework?: string;
        /** v1.1: a folder that folds; `defaultOpen` opens it on load. */
        collapsible?: boolean;
        defaultOpen?: boolean;
        pages: ConfigPage[];
    }>;
};

export type ExamplesJson = {
    levels: Array<{ id: string; title: string }>;
    themes: Array<{
        name: string;
        title: string;
        description?: string;
        scheme: string;
        swatch?: string[];
        file?: { path: string; lang: string; content: string };
    }>;
};

export type ManifestEntry = {
    id: string;
    title: string;
    description: string;
    level: string;
    order: number;
    features: string[];
    docs?: string;
    layout: string;
    height?: number;
    files: string[];
    registry?: string[];
    packages?: string[];
    /** v1.9: a block of the Blocks page, not a gallery entry (§5.3). */
    block?: ManifestBlock;
};

export type Manifest = {
    files: Record<string, { lang: string; content: string; shared?: boolean }>;
    examples: ManifestEntry[];
};

export type RegistryItem = { name: string; registryDependencies?: string[] };

export type ExportInput = {
    project: ProjectJson;
    /**
     * project.json as written, to give its problems a line; by default the
     * project as site:export writes it (4-space JSON).
     */
    projectSource?: string;
    config: DocsConfig;
    /** Page path (file path without `.mdx`, `/`-separated) → source. */
    pages: Map<string, string>;
    /** Anything under docs/ that is neither a page nor config.json. */
    strayDocs: string[];
    examples: ExamplesJson;
    /**
     * Framework → its embed app: every HTML file (its path under
     * embed/<fw>/ → its source), its manifest.
     */
    embeds: Map<
        string,
        { html: Map<string, string>; manifest: Manifest | null }
    >;
    /** Present when the export has r/: the index and every item file. */
    registry: {
        index: RegistryItem[];
        items: Map<string, RegistryItem>;
    } | null;
};

// ─── The vocabulary (§3.4) ──────────────────────────────────────────────────

type PropKind = "string" | "number" | "boolean" | "array";
type ComponentSpec = {
    required?: Record<string, PropKind>;
    optional?: Record<string, PropKind>;
    enums?: Record<string, readonly (string | number)[]>;
    landingOnly?: boolean;
    /** The only component this one may sit directly inside. */
    parent?: string;
};

export const VOCABULARY: Record<string, ComponentSpec> = {
    Example: {
        required: { id: "string" },
        optional: {
            framework: "string",
            theme: "string",
            height: "number",
            variant: "string",
            label: "string",
        },
        enums: { variant: ["inline", "bleed", "card", "showcase"] },
    },
    Callout: {
        required: { type: "string" },
        optional: { title: "string" },
        enums: { type: ["info", "warn", "danger"] },
    },
    Tabs: { required: { items: "array" } },
    Tab: { required: { value: "string" }, parent: "Tabs" },
    Steps: {},
    Step: { parent: "Steps" },
    Cards: {},
    Card: {
        required: { title: "string", href: "string" },
        optional: { description: "string" },
        parent: "Cards",
    },
    InstallCommand: { required: { item: "string" } },
    Framework: { required: { name: "string" } },
    Hero: {
        required: { title: "string" },
        optional: {
            description: "string",
            eyebrow: "string",
            background: "string",
            actions: "array",
        },
        enums: { background: ["none", "grid"] },
        landingOnly: true,
    },
    Section: {
        required: { title: "string" },
        optional: { eyebrow: "string", description: "string" },
        landingOnly: true,
    },
    Features: {
        optional: { columns: "number", numbered: "boolean" },
        enums: { columns: [2, 3, 4] },
        landingOnly: true,
    },
    Feature: {
        required: { title: "string" },
        landingOnly: true,
        parent: "Features",
    },
    Pills: {
        required: { items: "array" },
        optional: { strike: "boolean" },
        landingOnly: true,
    },
};

/** `Action` (§3.4): the buttons of a `<Hero>`. */
const ACTION_VARIANTS = ["primary", "secondary", "ghost"];
const ACTION_ICONS = ["arrow", "external"];

const FRONTMATTER_KEYS = new Set(["title", "description", "layout"]);

// ─── MDX ────────────────────────────────────────────────────────────────────

const parser = unified().use(remarkParse).use(remarkMdx).use(remarkGfm);

type Page = {
    frontmatter: Record<string, unknown> | null;
    /** The line of each top-level frontmatter field, in the file. */
    fields: Map<string, number>;
    tree: Root | null;
    /** Lines taken by the frontmatter, to report body positions in the file. */
    offset: number;
    error?: string;
};

/** The line of each top-level key of a frontmatter block, in the file. */
function fieldLines(yaml: string): Map<string, number> {
    const lines = new Map<string, number>();
    const lineCounter = new LineCounter();
    const contents = parseDocument(yaml, { lineCounter }).contents as {
        items?: { key?: { value?: unknown; range?: number[] } }[];
    } | null;
    for (const pair of contents?.items ?? []) {
        const offset = pair.key?.range?.[0];
        if (typeof pair.key?.value !== "string" || offset === undefined) {
            continue;
        }
        // + 1: the block starts under its opening `---`
        lines.set(pair.key.value, lineCounter.linePos(offset).line + 1);
    }
    return lines;
}

function parsePage(source: string): Page {
    const match = source.match(/^---\n([\s\S]*?)\n---\n/);
    let frontmatter: Record<string, unknown> | null = null;
    let fields = new Map<string, number>();
    let offset = 0;
    let body = source;
    if (match) {
        offset = match[0].split("\n").length - 1;
        body = source.slice(match[0].length);
        try {
            const parsed = parseYaml(match[1] ?? "");
            if (parsed && typeof parsed === "object") {
                frontmatter = parsed as Record<string, unknown>;
            }
            fields = fieldLines(match[1] ?? "");
        } catch (error) {
            return {
                frontmatter: null,
                fields,
                tree: null,
                offset,
                error: `frontmatter is not YAML (${(error as Error).message})`,
            };
        }
    }
    try {
        return {
            frontmatter,
            fields,
            tree: parser.parse(body) as Root,
            offset,
        };
    } catch (error) {
        return {
            frontmatter,
            fields,
            tree: null,
            offset,
            error: `not valid MDX (${(error as Error).message})`,
        };
    }
}

// ─── v1.2: search and sharing ───────────────────────────────────────────────

/** A length in characters: Unicode code points, as the contract counts them. */
const length = (text: string) => [...text].length;

/**
 * Why a description is not 50–160 characters long, or null when it is. It is
 * counted as the reader sees it: inline code marks are not characters.
 */
function descriptionLength(text: string): string | null {
    const { min, max } = LIMITS.description;
    const n = length(text.replace(/`([^`]*)`/g, "$1"));
    return n < min || n > max
        ? `description is ${n} characters: ${min}–${max}`
        : null;
}

/**
 * The heading level `www` renders for a component (§3.4): `<Hero>` the h1, a
 * `<Section>`'s title an h2, a `<Feature>`'s title one level below its
 * section (h3, or h2 outside one), a `<Card>`'s title an h3 wherever it is.
 */
function renderedLevel(name: string, ancestors: string[]): number | null {
    switch (name) {
        case "Hero":
            return 1;
        case "Section":
            return 2;
        case "Feature":
            return ancestors.includes("Section") ? 3 : 2;
        case "Card":
            return 3;
        default:
            return null;
    }
}

/** `<meta name="robots" content="noindex">`, in any attribute order and quoting. */
function isNoindex(tag: string): boolean {
    return (
        /\bname\s*=\s*(["']?)robots\1(?=[\s/>])/i.test(tag) &&
        /\bcontent\s*=\s*(?:(["'])[^"']*\bnoindex\b[^"']*\1|noindex(?=[\s/>]))/i.test(
            tag,
        )
    );
}

/** The line of the first `"key":` in a JSON text, if any. */
function lineOfKey(text: string, key: string): number | null {
    const index = text.indexOf(`"${key}":`);
    return index === -1 ? null : text.slice(0, index).split("\n").length;
}

/** Heading anchors, as Fumadocs generates them (github-slugger over text). */
function anchorsOf(tree: Root): Set<string> {
    const slugger = new GithubSlugger();
    const anchors = new Set<string>();
    visit(tree, "heading", (node) => {
        anchors.add(slugger.slug(textOf(node)));
    });
    return anchors;
}

/**
 * The value of an attribute expression, when it is a plain literal: arrays,
 * objects, strings, numbers, booleans. Anything computed is rejected — a
 * page is data, not code.
 */
function staticValue(node: Expression): unknown {
    switch (node.type) {
        case "Literal":
            return node.value;
        case "TemplateLiteral":
            if (node.expressions.length === 0) {
                return node.quasis.map((q) => q.value.cooked).join("");
            }
            break;
        case "UnaryExpression":
            if (node.operator === "-" && node.argument.type === "Literal") {
                return -(node.argument.value as number);
            }
            break;
        case "ArrayExpression":
            return node.elements.map((element) => {
                if (!element || element.type === "SpreadElement") {
                    throw new Error("holes and spreads are not static");
                }
                return staticValue(element);
            });
        case "ObjectExpression": {
            const object: Record<string, unknown> = {};
            for (const property of node.properties) {
                if (
                    property.type !== "Property" ||
                    property.computed ||
                    property.kind !== "init"
                ) {
                    throw new Error("only plain properties are static");
                }
                const key =
                    property.key.type === "Identifier"
                        ? property.key.name
                        : String((property.key as { value: unknown }).value);
                object[key] = staticValue(property.value as Expression);
            }
            return object;
        }
    }
    throw new Error(`${node.type} is not a static value`);
}

type Attribute = { name: string; value: unknown };

type JsxNode = Extract<
    Nodes,
    { type: "mdxJsxFlowElement" | "mdxJsxTextElement" }
>;

function attributesOf(node: JsxNode, report: (p: string) => void) {
    const attributes: Attribute[] = [];
    for (const attribute of node.attributes) {
        if (attribute.type !== "mdxJsxAttribute") {
            report("spread attributes are not allowed");
            continue;
        }
        const raw = attribute.value;
        if (raw === null || raw === undefined) {
            attributes.push({ name: attribute.name, value: true });
        } else if (typeof raw === "string") {
            attributes.push({ name: attribute.name, value: raw });
        } else {
            const statement = raw.data?.estree?.body[0];
            if (statement?.type !== "ExpressionStatement") {
                report(`${attribute.name}={…} is not an expression`);
                continue;
            }
            try {
                attributes.push({
                    name: attribute.name,
                    value: staticValue(statement.expression),
                });
            } catch (error) {
                report(`${attribute.name}={…}: ${(error as Error).message}`);
            }
        }
    }
    return attributes;
}

// ─── Validation ─────────────────────────────────────────────────────────────

const EXTERNAL = /^[a-z][a-z0-9+.-]*:|^\/\//i;

export function validate(input: ExportInput): string[] {
    const problems: string[] = [];
    const { project, config, examples, embeds, registry } = input;

    // project.json
    if (project.contract !== CONTRACT) {
        problems.push(
            `project.json: contract ${project.contract}, this export implements ${CONTRACT}`,
        );
    }
    for (const key of ["slug", "title", "description"] as const) {
        if (typeof project[key] !== "string" || !project[key]) {
            problems.push(`project.json: "${key}" is missing`);
        }
    }
    if (!Array.isArray(project.frameworks) || project.frameworks.length === 0) {
        problems.push("project.json: no frameworks");
    } else if (!project.frameworks.includes(project.defaultFramework)) {
        problems.push(
            `project.json: defaultFramework "${project.defaultFramework}" is not in frameworks`,
        );
    }
    if (registry && !project.registry) {
        problems.push(
            "project.json: r/ is present but registry.namespace is not",
        );
    }
    if (!registry && project.registry) {
        problems.push(
            "project.json: registry.namespace is set but r/ is missing",
        );
    }
    if (
        project.repository !== undefined &&
        !/^https:\/\/\S+$/.test(project.repository)
    ) {
        problems.push(
            `project.json: repository "${project.repository}" is not an https:// URL`,
        );
    }
    const namespace = project.registry?.namespace;
    if (namespace !== undefined && !/^@[a-z0-9][a-z0-9-]*$/.test(namespace)) {
        problems.push(
            `project.json: registry.namespace "${namespace}" is not @name`,
        );
    }
    // v1.2 (§2): the description's length, the keywords.
    const projectSource =
        input.projectSource ?? `${JSON.stringify(project, null, 4)}\n`;
    const projectAt = (key: string) => {
        const line = lineOfKey(projectSource, key);
        return line === null ? "project.json" : `project.json:${line}`;
    };
    const wrongDescription =
        typeof project.description === "string" && project.description
            ? descriptionLength(project.description)
            : null;
    if (wrongDescription) {
        problems.push(`${projectAt("description")}: ${wrongDescription} (§2)`);
    }
    if (project.keywords !== undefined) {
        const where = projectAt("keywords");
        const { keywords } = project;
        const { min, max } = LIMITS.keywords;
        if (
            !Array.isArray(keywords) ||
            keywords.length < min ||
            keywords.length > max
        ) {
            problems.push(
                `${where}: keywords must list ${min}–${max} topics (§2)`,
            );
        } else {
            const seen = new Set<string>();
            for (const keyword of keywords as unknown[]) {
                if (
                    typeof keyword !== "string" ||
                    !keyword ||
                    keyword.trim() !== keyword
                ) {
                    problems.push(
                        `${where}: keywords: ${JSON.stringify(keyword)} is not a topic: a non-empty string, no surrounding spaces (§2)`,
                    );
                    continue;
                }
                const topic = `${where}: keywords: "${keyword}"`;
                if (keyword !== keyword.toLowerCase()) {
                    problems.push(`${topic} is not lowercase (§2)`);
                }
                if (length(keyword) > LIMITS.keywords.length) {
                    problems.push(
                        `${topic} is ${length(keyword)} characters: at most ${LIMITS.keywords.length} (§2)`,
                    );
                }
                if (seen.has(keyword)) {
                    problems.push(`${topic} is listed twice (§2)`);
                }
                seen.add(keyword);
            }
        }
    }

    // r/
    const itemNames = new Set<string>();
    if (registry) {
        for (const item of registry.index) {
            if (itemNames.has(item.name)) {
                problems.push(`r/index.json: "${item.name}" is listed twice`);
            }
            itemNames.add(item.name);
            if (!registry.items.has(item.name)) {
                problems.push(
                    `r/index.json: "${item.name}" has no r/${item.name}.json`,
                );
            }
        }
        for (const [name, item] of registry.items) {
            if (!itemNames.has(name)) {
                problems.push(`r/${name}.json is not listed in r/index.json`);
            }
            for (const dep of item.registryDependencies ?? []) {
                if (/^https?:\/\//.test(dep)) continue;
                const match = dep.match(/^(@[a-z0-9][a-z0-9-]*)\/(.+)$/);
                if (!match) {
                    problems.push(
                        `r/${name}.json: dependency "${dep}" is not namespaced (§7)`,
                    );
                } else if (
                    match[1] === namespace &&
                    !itemNames.has(match[2] ?? "")
                ) {
                    problems.push(
                        `r/${name}.json: dependency "${dep}" does not exist`,
                    );
                }
            }
        }
    }

    // examples.json
    const levels = new Set<string>();
    for (const level of examples.levels ?? []) {
        if (!level.id || !level.title) {
            problems.push("examples.json: a level needs an id and a title");
        }
        if (levels.has(level.id)) {
            problems.push(
                `examples.json: level "${level.id}" is declared twice`,
            );
        }
        levels.add(level.id);
    }
    if (levels.size === 0) problems.push("examples.json: no levels");
    const themes = new Set<string>();
    for (const theme of examples.themes ?? []) {
        if (!theme.name || !theme.title) {
            problems.push("examples.json: a theme needs a name and a title");
        }
        if (themes.has(theme.name)) {
            problems.push(
                `examples.json: theme "${theme.name}" is declared twice`,
            );
        }
        themes.add(theme.name);
        if (theme.scheme !== "light" && theme.scheme !== "dark") {
            problems.push(
                `examples.json: theme "${theme.name}" has scheme "${theme.scheme}"`,
            );
        }
    }
    if (!examples.themes?.some((t) => t.scheme === "light")) {
        problems.push("examples.json: no light theme (the default, §5.1)");
    }

    // Pages: parse once; anchors are needed before links are checked.
    const pages = new Map<string, Page>();
    for (const [pagePath, source] of input.pages) {
        pages.set(pagePath, parsePage(source));
    }
    const anchors = new Map<string, Set<string>>();
    for (const [pagePath, page] of pages) {
        if (page.tree) anchors.set(pagePath, anchorsOf(page.tree));
    }

    // Example ids, per framework and across all.
    const exampleIds = new Map<string, Set<string>>();
    const allExampleIds = new Set<string>();
    for (const [framework, embed] of embeds) {
        const ids = new Set(embed.manifest?.examples.map((e) => e.id) ?? []);
        exampleIds.set(framework, ids);
        for (const id of ids) allExampleIds.add(id);
    }
    // v1.9: the block examples, by id, as the first framework declares them
    // (a block is the same in every framework, checked with the manifests).
    const blocks = new Map<string, ManifestBlock>();
    for (const framework of project.frameworks ?? []) {
        for (const entry of embeds.get(framework)?.manifest?.examples ?? []) {
            if (isBlock(entry.block) && !blocks.has(entry.id)) {
                blocks.set(entry.id, entry.block);
            }
        }
    }
    /** v1.9 (§4): the gallery is empty when every example is a block. */
    const galleryIsEmpty = [...allExampleIds].every((id) => blocks.has(id));

    /** A base-free link (§3.3): what is wrong with it, or null. */
    function linkProblem(url: string, from: string | null): string | null {
        if (EXTERNAL.test(url)) return null;
        if (url.startsWith("#")) {
            if (from === null) return "an anchor-only link has no page";
            return anchors.get(from)?.has(url.slice(1))
                ? null
                : `no heading "${url.slice(1)}" on this page`;
        }
        if (!url.startsWith("/")) {
            return "relative links are not allowed (§3.3); write /docs/…";
        }
        const [pathname = "", anchor] = url.split("#", 2);
        if (pathname === "/")
            return anchor ? "the landing has no anchors" : null;
        if (pathname === "/examples") {
            return galleryIsEmpty ? "there are no examples" : null;
        }
        // v1.9: the Blocks page, Featured or one category, base-free.
        const blocksPage = pathname.match(/^\/blocks(?:\/([^/]+))?\/?$/);
        if (blocksPage) return blocksLinkProblem(blocksPage[1], anchor);
        // v1.7: the site's AI agents docs, reserved and base-free, the same
        // for every project; an anchor is a heading www owns, unchecked.
        if (pathname === "/ai") return null;
        if (pathname.startsWith("/ai/")) {
            return "the AI agents docs are linked as /ai (optionally /ai#anchor), nothing below it (§3.3, v1.7)";
        }
        if (pathname === "/create") {
            return project.create
                ? null
                : "the project declares no Create page (§2, v1.6)";
        }
        const example = pathname.match(/^\/examples\/([^/]+)$/);
        if (example) {
            const id = example[1] ?? "";
            if (!allExampleIds.has(id)) return `no example "${id}"`;
            const block = blocks.get(id);
            return block
                ? `"${id}" is a block, on the Blocks page and not in the gallery: link /blocks/${block.category}#${id} (§2, v1.9)`
                : null;
        }
        const doc = pathname.match(/^\/docs\/(.+)$/);
        if (doc) {
            const target = doc[1] ?? "";
            if (target === "index" || !input.pages.has(target)) {
                return `no page "${target}"`;
            }
            if (anchor !== undefined && !anchors.get(target)?.has(anchor)) {
                return `no heading "${anchor}" on ${target}`;
            }
            return null;
        }
        return "not a page, an anchor or an example (§3.3)";
    }

    /** A `/blocks` or `/blocks/<category>` link (v1.9, §3.3). */
    function blocksLinkProblem(
        category: string | undefined,
        anchor: string | undefined,
    ): string | null {
        const declared = project.blocks;
        const written = category ? `/blocks/${category}` : "/blocks";
        if (!declared) {
            return `${written}: the project declares no Blocks page (project.json blocks, §2, v1.9)`;
        }
        const categories = Array.isArray(declared.categories)
            ? declared.categories
            : [];
        if (
            category !== undefined &&
            !categories.some((entry) => entry?.id === category)
        ) {
            return `${written}: no block category "${category}" in project.json blocks.categories (§2)`;
        }
        if (anchor === undefined) return null;
        const on =
            category === undefined
                ? Array.isArray(declared.featured) &&
                  declared.featured.includes(anchor) &&
                  blocks.has(anchor)
                : blocks.get(anchor)?.category === category;
        return on
            ? null
            : `${written}#${anchor}: no block "${anchor}" on that page`;
    }

    // docs/config.json
    const listed = new Map<string, number>();
    for (const section of config.sections ?? []) {
        if (!section.label)
            problems.push("config.json: a section has no label");
        if (
            section.framework &&
            !project.frameworks?.includes(section.framework)
        ) {
            problems.push(
                `config.json: section "${section.label}" names framework "${section.framework}"`,
            );
        }
        for (const key of ["collapsible", "defaultOpen"] as const) {
            if (
                section[key] !== undefined &&
                typeof section[key] !== "boolean"
            ) {
                problems.push(
                    `config.json: section "${section.label}" ${key} must be a boolean`,
                );
            }
        }
        if (section.defaultOpen !== undefined && !section.collapsible) {
            problems.push(
                `config.json: section "${section.label}" has defaultOpen but is not collapsible`,
            );
        }
        for (const page of section.pages ?? []) {
            if (!page.label) {
                problems.push(
                    `config.json: a page in "${section.label}" has no label`,
                );
            }
            if ("href" in page) {
                if (!page.external || !EXTERNAL.test(page.href)) {
                    problems.push(
                        `config.json: "${page.label}" has an href that is not an external link`,
                    );
                }
                continue;
            }
            listed.set(page.path, (listed.get(page.path) ?? 0) + 1);
            if (page.path === "index") {
                problems.push(
                    "config.json: index is the landing, not a sidebar page",
                );
            } else if (!input.pages.has(page.path)) {
                problems.push(
                    `config.json: "${page.path}" has no ${page.path}.mdx`,
                );
            }
        }
    }
    for (const [pagePath, count] of listed) {
        if (count > 1) {
            problems.push(
                `config.json: "${pagePath}" is listed ${count} times`,
            );
        }
    }
    for (const pagePath of input.pages.keys()) {
        if (pagePath !== "index" && !listed.has(pagePath)) {
            problems.push(`docs/${pagePath}.mdx is not listed in config.json`);
        }
    }
    if (!input.pages.has("index"))
        problems.push("docs/index.mdx is missing (§3.5)");
    for (const stray of input.strayDocs) {
        problems.push(
            `docs/${stray}: only .mdx pages and config.json belong in docs/`,
        );
    }

    // Pages
    for (const [pagePath, page] of pages) {
        const file = `docs/${pagePath}.mdx`;
        const at = (node: { position?: { start: { line: number } } }) =>
            node.position
                ? `${file}:${node.position.start.line + page.offset}`
                : file;
        if (page.error) {
            problems.push(`${file}: ${page.error}`);
            continue;
        }
        const fm = page.frontmatter;
        if (!fm) {
            problems.push(`${file}: no frontmatter`);
        } else {
            for (const key of ["title", "description"]) {
                if (
                    typeof fm[key] !== "string" ||
                    !(fm[key] as string).trim()
                ) {
                    problems.push(`${file}: frontmatter "${key}" is missing`);
                }
            }
            for (const key of Object.keys(fm)) {
                if (!FRONTMATTER_KEYS.has(key)) {
                    problems.push(`${file}: unknown frontmatter "${key}"`);
                }
            }
            if (pagePath === "index" && fm.layout !== "landing") {
                problems.push(`${file}: the landing needs layout: "landing"`);
            }
            if (pagePath !== "index" && fm.layout !== undefined) {
                problems.push(`${file}: layout is only for index.mdx`);
            }
            checkSearchFields(pagePath, page);
        }
        const tree = page.tree;
        if (!tree) continue;

        // v1.2 (§3.4): the page's outline as www renders it, in document
        // order, under the page's h1 (its title; the landing's <Hero>).
        const landing = pagePath === "index";
        let previous = 1;
        let heroes = 0;

        // Parents, recorded on the way down: a component written on one line
        // parses as inline, inside a paragraph, and its container is the
        // paragraph's parent.
        const parents = new WeakMap<Nodes, Nodes>();
        /** Every enclosing component, nearest first. */
        const ancestorsOf = (node: Nodes) => {
            const names: string[] = [];
            for (let up = parents.get(node); up; up = parents.get(up)) {
                if (
                    (up.type === "mdxJsxFlowElement" ||
                        up.type === "mdxJsxTextElement") &&
                    up.name
                ) {
                    names.push(up.name);
                }
            }
            return names;
        };
        visit(tree, (node: Nodes, _index, parent) => {
            if (parent) parents.set(node, parent as Nodes);
            switch (node.type) {
                case "heading":
                    if (node.depth === 1) {
                        problems.push(
                            `${at(node)}: a Markdown # heading: the page's h1 is ${landing ? "its <Hero>'s title" : "its frontmatter title"} (§3.4)`,
                        );
                    } else if (node.depth > previous + 1) {
                        problems.push(
                            `${at(node)}: a ${"#".repeat(node.depth)} heading after an h${previous}: headings do not skip a level (§3.4)`,
                        );
                    }
                    previous = node.depth;
                    return;
                case "mdxjsEsm":
                    problems.push(`${at(node)}: import/export is not allowed`);
                    return;
                case "mdxFlowExpression":
                case "mdxTextExpression":
                    // `{/* comments */}` are fine; anything evaluated is not.
                    if ((node.data?.estree?.body.length ?? 0) > 0) {
                        problems.push(
                            `${at(node)}: {expressions} are not allowed`,
                        );
                    }
                    return;
                case "html":
                    problems.push(`${at(node)}: raw HTML is not allowed`);
                    return;
                case "code":
                    if (!node.lang) {
                        problems.push(
                            `${at(node)}: a code block needs a language`,
                        );
                    }
                    if (
                        node.meta &&
                        !/^title="[^"]*"$/.test(node.meta.trim())
                    ) {
                        problems.push(
                            `${at(node)}: code block meta "${node.meta}" — only title="…"`,
                        );
                    }
                    return;
                case "link":
                case "definition": {
                    const problem = linkProblem(node.url, pagePath);
                    if (problem)
                        problems.push(`${at(node)}: ${node.url} — ${problem}`);
                    return;
                }
                case "image":
                case "imageReference":
                    if (node.type === "image" && !EXTERNAL.test(node.url)) {
                        problems.push(
                            `${at(node)}: image ${node.url} must be absolute`,
                        );
                    }
                    if (!node.alt?.trim()) {
                        problems.push(
                            `${at(node)}: an image needs alt text: ![what it shows](…) (§3.4)`,
                        );
                    }
                    return;
                case "mdxJsxFlowElement":
                case "mdxJsxTextElement": {
                    if (node.name === "Hero" && ++heroes > 1 && landing) {
                        problems.push(
                            `${at(node)}: a second <Hero>: the landing has exactly one, its only h1 (§3.4)`,
                        );
                    }
                    const level = node.name
                        ? renderedLevel(node.name, ancestorsOf(node))
                        : null;
                    if (
                        node.name === "Card" &&
                        level !== null &&
                        level > previous + 1
                    ) {
                        problems.push(
                            `${at(node)}: a <Card> (an h${level}) after an h${previous}: headings do not skip a level (§3.4)`,
                        );
                    }
                    if (level !== null) previous = level;
                    checkElement(
                        node,
                        parent?.type === "paragraph"
                            ? parents.get(parent as Nodes)
                            : (parent as Nodes | undefined),
                        pagePath,
                        at(node),
                    );
                    return;
                }
            }
        });
        if (landing && heroes === 0) {
            problems.push(
                `${file}:1: the landing has no <Hero>: its title is the landing's h1 (§3.4)`,
            );
        }
    }

    /** The frontmatter's lengths, and the landing's title (v1.2, §3.2). */
    function checkSearchFields(pagePath: string, page: Page) {
        const file = `docs/${pagePath}.mdx`;
        const at = (key: string) => `${file}:${page.fields.get(key) ?? 1}`;
        const { title, description } = page.frontmatter ?? {};
        if (typeof title === "string" && length(title) > LIMITS.title) {
            problems.push(
                `${at("title")}: frontmatter: title is ${length(title)} characters: at most ${LIMITS.title} (§3.2)`,
            );
        }
        const wrong =
            typeof description === "string" && description
                ? descriptionLength(description)
                : null;
        if (wrong) {
            problems.push(`${at("description")}: frontmatter: ${wrong} (§3.2)`);
        }
        if (
            pagePath !== "index" ||
            typeof title !== "string" ||
            !title ||
            typeof project.title !== "string" ||
            !project.title
        ) {
            return;
        }
        if (!title.includes(project.title)) {
            problems.push(
                `${at("title")}: frontmatter: the landing's title "${title}" is its <title>: it contains the project's title "${project.title}" (§3.2)`,
            );
        } else if (title.trim() === project.title) {
            problems.push(
                `${at("title")}: frontmatter: the landing's title is its <title>: say what ${project.title} is, not only its name ("${project.title} — …") (§3.2)`,
            );
        }
    }

    function checkElement(
        node: JsxNode,
        parent: Nodes | undefined,
        pagePath: string,
        where: string,
    ) {
        const name = node.name;
        const spec = name ? VOCABULARY[name] : undefined;
        if (!name || !spec) {
            problems.push(
                `${where}: <${name ?? ""}> is not in the vocabulary (§3.4)`,
            );
            return;
        }
        if (spec.landingOnly && pagePath !== "index") {
            problems.push(`${where}: <${name}> belongs on the landing only`);
        }
        if (spec.parent) {
            const parentName =
                parent?.type === "mdxJsxFlowElement" ||
                parent?.type === "mdxJsxTextElement"
                    ? parent.name
                    : null;
            if (parentName !== spec.parent) {
                problems.push(
                    `${where}: <${name}> belongs inside <${spec.parent}>`,
                );
            }
        }
        const attributes = attributesOf(node, (p) =>
            problems.push(`${where}: <${name}> ${p}`),
        );
        const props = new Map(attributes.map((a) => [a.name, a.value]));
        const kinds = { ...spec.required, ...spec.optional };
        for (const required of Object.keys(spec.required ?? {})) {
            if (!props.has(required)) {
                problems.push(`${where}: <${name}> needs ${required}`);
            }
        }
        for (const [prop, value] of props) {
            const kind = kinds[prop];
            if (!kind) {
                problems.push(`${where}: <${name}> has no prop "${prop}"`);
                continue;
            }
            const ok =
                kind === "array" ? Array.isArray(value) : typeof value === kind;
            if (!ok) {
                problems.push(`${where}: <${name} ${prop}> must be a ${kind}`);
                continue;
            }
            const allowed = spec.enums?.[prop];
            if (allowed && !allowed.includes(value as string | number)) {
                problems.push(
                    `${where}: <${name} ${prop}="${value}"> — one of ${allowed.join(", ")}`,
                );
            }
        }

        const text = (prop: string) =>
            typeof props.get(prop) === "string"
                ? (props.get(prop) as string)
                : undefined;
        switch (name) {
            case "Example": {
                const id = text("id");
                const framework = text("framework");
                if (framework && !project.frameworks?.includes(framework)) {
                    problems.push(
                        `${where}: <Example framework="${framework}"> is not a framework`,
                    );
                }
                const ids = framework
                    ? exampleIds.get(framework)
                    : exampleIds.get(project.defaultFramework);
                if (id && !ids?.has(id)) {
                    problems.push(
                        `${where}: <Example id="${id}"> is not in the ${framework ?? project.defaultFramework} manifest`,
                    );
                }
                const theme = text("theme");
                if (theme && !themes.has(theme)) {
                    problems.push(
                        `${where}: <Example theme="${theme}"> is not in examples.json`,
                    );
                }
                if (props.has("label") && text("variant") !== "showcase") {
                    problems.push(
                        `${where}: <Example label> is only for variant="showcase"`,
                    );
                }
                break;
            }
            case "InstallCommand": {
                const item = text("item");
                if (!registry) {
                    problems.push(`${where}: <InstallCommand> without r/`);
                } else if (item && !itemNames.has(item)) {
                    problems.push(
                        `${where}: <InstallCommand item="${item}"> is not in r/`,
                    );
                }
                break;
            }
            case "Framework": {
                const framework = text("name");
                if (framework && !project.frameworks?.includes(framework)) {
                    problems.push(
                        `${where}: <Framework name="${framework}"> is not a framework`,
                    );
                }
                break;
            }
            case "Card": {
                const href = text("href");
                const problem = href && linkProblem(href, pagePath);
                if (problem)
                    problems.push(
                        `${where}: <Card href="${href}"> — ${problem}`,
                    );
                break;
            }
            case "Tabs":
            case "Pills": {
                const items = props.get("items");
                if (
                    Array.isArray(items) &&
                    !items.every((i) => typeof i === "string")
                ) {
                    problems.push(`${where}: <${name} items> must be strings`);
                }
                break;
            }
            case "Hero": {
                const actions = props.get("actions");
                if (!Array.isArray(actions)) break;
                for (const action of actions) {
                    const { label, href, variant, icon, ...rest } = (action ??
                        {}) as Record<string, unknown>;
                    if (typeof label !== "string" || typeof href !== "string") {
                        problems.push(
                            `${where}: <Hero actions> are { label, href, variant?, icon? }`,
                        );
                        continue;
                    }
                    for (const key of Object.keys(rest)) {
                        problems.push(
                            `${where}: <Hero> action "${label}" has no "${key}"`,
                        );
                    }
                    if (
                        variant !== undefined &&
                        !ACTION_VARIANTS.includes(variant as string)
                    ) {
                        problems.push(
                            `${where}: <Hero> action "${label}" variant "${variant}" — one of ${ACTION_VARIANTS.join(", ")}`,
                        );
                    }
                    if (
                        icon !== undefined &&
                        !ACTION_ICONS.includes(icon as string)
                    ) {
                        problems.push(
                            `${where}: <Hero> action "${label}" icon "${icon}" — one of ${ACTION_ICONS.join(", ")}`,
                        );
                    }
                    const token = label.match(/\{([^}]*)\}/g) ?? [];
                    for (const t of token) {
                        if (t !== "{examples}") {
                            problems.push(
                                `${where}: <Hero> action "${label}" — the only token is {examples}`,
                            );
                        } else if (galleryIsEmpty) {
                            problems.push(
                                `${where}: <Hero> action "${label}" counts examples, and there are none`,
                            );
                        }
                    }
                    const problem = linkProblem(href, pagePath);
                    if (problem)
                        problems.push(
                            `${where}: <Hero> action ${href} — ${problem}`,
                        );
                }
                break;
            }
        }
    }

    // v1.5 (§2): the adapters, every framework among them.
    if (project.adapters !== undefined) {
        problems.push(...adaptersProblems(project, projectAt));
    }
    // v1.10 (§2, §7): the registry's frameworks and their commands, and the
    // bases' framework.
    if (project.registry?.frameworks !== undefined) {
        problems.push(...registryFrameworksProblems(project, projectAt));
    }
    for (const entry of project.bases ?? []) {
        const expected = registryFrameworkNames(project)[0];
        if (entry.framework !== undefined && entry.framework !== expected) {
            problems.push(
                `${projectAt("bases")}: bases: "${entry.name}"'s framework "${entry.framework}" is not the registry's first framework, "${expected}": the bases are its (§2)`,
            );
        }
    }

    // v1.6 (§2): the Create page — its shape, its framework, its file.
    if (project.create !== undefined) {
        const where = projectAt("create");
        const create = project.create as Partial<
            NonNullable<ProjectJson["create"]>
        >;
        if (typeof create !== "object" || create === null) {
            problems.push(`${where}: create must be an object (§2)`);
        } else {
            if (
                typeof create.title !== "string" ||
                !create.title ||
                create.title.length > LIMITS.title
            ) {
                problems.push(
                    `${where}: create.title must be 1–${LIMITS.title} characters (§2)`,
                );
            }
            const wrong =
                typeof create.description === "string" && create.description
                    ? descriptionLength(create.description)
                    : "is missing";
            if (wrong) {
                problems.push(`${where}: create.description ${wrong} (§2)`);
            }
            if (
                typeof create.framework !== "string" ||
                !project.frameworks?.includes(create.framework)
            ) {
                problems.push(
                    `${where}: create.framework "${create.framework}" is not in frameworks (§2)`,
                );
            } else if (!embeds.get(create.framework)?.html.has("create.html")) {
                problems.push(
                    `embed/${create.framework}/create.html is missing: project.json declares a Create page (§2)`,
                );
            }
        }
    }

    // v1.9 (§2): the Blocks page — its shape, then what it names.
    if (project.blocks !== undefined) {
        problems.push(
            ...blocksPageProblems(project.blocks, projectAt),
            ...blocksProblems(project.blocks, blocks, projectAt),
        );
    }

    // embed/<fw>/ and manifests
    for (const framework of project.frameworks ?? []) {
        const embed = embeds.get(framework);
        if (!embed?.html.has("index.html"))
            problems.push(`embed/${framework}/index.html is missing`);
        if (!embed?.manifest) {
            problems.push(`embed/${framework}/manifest.json is missing`);
            continue;
        }
        const where = `embed/${framework}/manifest.json`;
        const { files, examples: entries } = embed.manifest;
        const seen = new Set<string>();
        const used = new Set<string>();
        for (const entry of entries) {
            const label = `${where}: "${entry.id}"`;
            if (seen.has(entry.id)) problems.push(`${label} is listed twice`);
            seen.add(entry.id);
            for (const key of ["title", "description"] as const) {
                if (typeof entry[key] !== "string" || !entry[key]) {
                    problems.push(`${label} has no ${key}`);
                }
            }
            if (!levels.has(entry.level)) {
                problems.push(
                    `${label}: level "${entry.level}" is not in examples.json`,
                );
            }
            if (typeof entry.order !== "number")
                problems.push(`${label} has no order`);
            if (!Array.isArray(entry.features))
                problems.push(`${label} has no features`);
            if (entry.layout !== "fill" && entry.layout !== "flow") {
                problems.push(
                    `${label}: layout "${entry.layout}" — fill or flow`,
                );
            }
            if (entry.layout === "fill" && typeof entry.height !== "number") {
                problems.push(`${label}: a fill example needs a height`);
            }
            if (entry.height !== undefined && !(entry.height > 0)) {
                problems.push(`${label}: height ${entry.height}`);
            }
            if (entry.docs !== undefined) {
                const problem = entry.docs.startsWith("/docs/")
                    ? linkProblem(entry.docs, null)
                    : "docs must be a /docs/… link";
                if (problem)
                    problems.push(`${label}: docs ${entry.docs} — ${problem}`);
            }
            if (!entry.files?.length) problems.push(`${label} shows no files`);
            for (const file of entry.files ?? []) {
                used.add(file);
                if (!files[file])
                    problems.push(`${label}: file "${file}" is not in files`);
            }
            for (const item of entry.registry ?? []) {
                if (!itemNames.has(item)) {
                    problems.push(
                        `${label}: registry item "${item}" is not in r/`,
                    );
                }
            }
            // v1.9 (§5.3): a block, the same in every framework, its item in r/
            const first = blocks.get(entry.id);
            if (entry.block === undefined) {
                if (first) {
                    problems.push(
                        `${label}: a block in the project's other frameworks, but not here: a block is the same in every framework (§5.3)`,
                    );
                }
                continue;
            }
            if (!isBlock(entry.block)) {
                problems.push(
                    `${label}: block ${JSON.stringify(entry.block)} is not { "category", "item" } (§5.3)`,
                );
                continue;
            }
            const { category, item } = entry.block;
            if (!project.blocks) {
                problems.push(
                    `${label} is a block, but project.json declares no blocks: a block example needs the Blocks page (§2)`,
                );
            } else if (
                Array.isArray(project.blocks.categories) &&
                !project.blocks.categories.some(
                    (declared) => declared?.id === category,
                )
            ) {
                problems.push(
                    `${label}: block category "${category}" is not in project.json blocks.categories (§2)`,
                );
            }
            if (item.includes("/") || item.startsWith("@")) {
                problems.push(
                    `${label}: block item "${item}" is written without the namespace (§5.3)`,
                );
            } else if (!itemNames.has(item)) {
                problems.push(
                    `${label}: block item "${item}" is not in r/: the install command names it (§5.3, §7)`,
                );
            }
            if (first && (first.category !== category || first.item !== item)) {
                problems.push(
                    `${label} declares another block than in the project's other frameworks: a block is the same in every framework (§5.3)`,
                );
            }
        }
        for (const file of Object.keys(files)) {
            if (!used.has(file))
                problems.push(
                    `${where}: file "${file}" is shown by no example`,
                );
        }
    }
    // v1.2 (§5.1): every HTML file of an embed app stays out of search.
    for (const [framework, embed] of embeds) {
        for (const [name, source] of embed.html) {
            // a meta inside a comment does not count; a comment keeps its
            // newlines so lines stay the file's
            const html = source.replace(/<!--[\s\S]*?-->/g, (comment) =>
                comment.replace(/[^\n]/g, ""),
            );
            if (
                [...html.matchAll(/<meta\b[^>]*>/gi)].some(([tag]) =>
                    isNoindex(tag),
                )
            ) {
                continue;
            }
            const head = /<head\b/i.exec(html);
            const file = `embed/${framework}/${name}`;
            problems.push(
                `${head ? `${file}:${html.slice(0, head.index).split("\n").length}` : file}: needs <meta name="robots" content="noindex">: an example is not a page for search engines (§5.1)`,
            );
        }
    }
    for (const framework of embeds.keys()) {
        if (!project.frameworks?.includes(framework)) {
            problems.push(
                `embed/${framework}/ is not a framework in project.json`,
            );
        }
    }

    return problems;
}

// ─── v1.9: the Blocks page ──────────────────────────────────────────────────

const isObject = (value: unknown): value is Record<string, unknown> =>
    typeof value === "object" && value !== null && !Array.isArray(value);

/** A manifest example's `block` (§5.3): exactly `{ category, item }`. */
/** v1.5 (§2): 1–12 unique adapter ids, every framework among them. */
function adaptersProblems(
    project: ProjectJson,
    projectAt: (key: string) => string,
): string[] {
    const where = projectAt("adapters");
    const { adapters } = project;
    if (
        !Array.isArray(adapters) ||
        adapters.length < 1 ||
        adapters.length > 12
    ) {
        return [`${where}: adapters must list 1–12 frameworks (§2)`];
    }
    const problems: string[] = [];
    const seen = new Set<string>();
    for (const adapter of adapters as unknown[]) {
        if (
            typeof adapter !== "string" ||
            !/^[a-z0-9][a-z0-9-]*$/.test(adapter)
        ) {
            problems.push(
                `${where}: adapters: ${JSON.stringify(adapter)} is not an id: lowercase letters, digits and dashes (§2)`,
            );
        } else if (seen.has(adapter)) {
            problems.push(
                `${where}: adapters: "${adapter}" is listed twice (§2)`,
            );
        } else {
            seen.add(adapter);
        }
    }
    for (const framework of project.frameworks ?? []) {
        if (!seen.has(framework)) {
            problems.push(
                `${where}: adapters: the framework "${framework}" is missing: every framework is an adapter (§2)`,
            );
        }
    }
    return problems;
}

/**
 * v1.10 (§2): the registry's frameworks, the first first; without
 * `registry.frameworks`, the project's first framework alone.
 */
export function registryFrameworkNames(project: ProjectJson): string[] {
    const declared = project.registry?.frameworks;
    if (
        typeof declared === "object" &&
        declared !== null &&
        !Array.isArray(declared) &&
        Object.keys(declared).length > 0
    ) {
        return Object.keys(declared);
    }
    return project.frameworks?.slice(0, 1) ?? [];
}

/** The placeholders an install command may hold (v1.10, §7). */
const COMMAND_PLACEHOLDER = /\{([^{}]*)\}/g;

/**
 * v1.10 (§2, §7): `registry.frameworks` is 1–12 frameworks of `frameworks`,
 * none named like a base, each `{ command }`: an `npx` command of words
 * separated by single spaces, with `{name}` exactly once and no placeholder
 * but `{name}` and `{namespace}`.
 */
function registryFrameworksProblems(
    project: ProjectJson,
    projectAt: (key: string) => string,
): string[] {
    const where = projectAt("registry");
    const frameworks: unknown = project.registry?.frameworks;
    if (
        typeof frameworks !== "object" ||
        frameworks === null ||
        Array.isArray(frameworks)
    ) {
        return [
            `${where}: registry.frameworks is ${JSON.stringify(frameworks)}: an object of { "<framework>": { "command" } } (§7)`,
        ];
    }
    const problems: string[] = [];
    const entries = Object.entries(frameworks);
    if (entries.length < 1 || entries.length > 12) {
        problems.push(
            `${where}: registry.frameworks lists ${entries.length} frameworks: 1–12 (§7)`,
        );
    }
    const baseNames = new Set((project.bases ?? []).map((base) => base.name));
    for (const [framework, entry] of entries) {
        if (!project.frameworks?.includes(framework)) {
            problems.push(
                `${where}: registry.frameworks: "${framework}" is not in frameworks: a registry framework has its embed app and docs (§7)`,
            );
        }
        if (baseNames.has(framework)) {
            problems.push(
                `${where}: registry.frameworks: "${framework}" is also a base's name: both would be r/${framework}/ (§7)`,
            );
        }
        const value = entry as Record<string, unknown> | null;
        if (
            typeof value !== "object" ||
            value === null ||
            typeof value.command !== "string" ||
            Object.keys(value).some((key) => key !== "command")
        ) {
            problems.push(
                `${where}: registry.frameworks: "${framework}" is ${JSON.stringify(entry)}, not { "command" } (§7)`,
            );
            continue;
        }
        const command = value.command;
        const placeholders = [...command.matchAll(COMMAND_PLACEHOLDER)].map(
            (match) => match[1] ?? "",
        );
        const unknown = placeholders.filter(
            (name) => name !== "name" && name !== "namespace",
        );
        const names = placeholders.filter((name) => name === "name").length;
        const problem = !/^npx \S+( \S+)+$/.test(command)
            ? "is not an npx command of words separated by single spaces"
            : names !== 1
              ? `names {name} ${names} times, not once`
              : unknown.length > 0
                ? `has ${unknown.map((name) => `{${name}}`).join(", ")}: only {name} and {namespace} are replaced`
                : undefined;
        if (problem) {
            problems.push(
                `${where}: registry.frameworks: "${framework}"'s command "${command}" ${problem} (§7)`,
            );
        }
    }
    return problems;
}

function isBlock(value: unknown): value is ManifestBlock {
    return (
        isObject(value) &&
        typeof value.category === "string" &&
        typeof value.item === "string" &&
        Object.keys(value).every((key) => key === "category" || key === "item")
    );
}

/** A category's id: a path segment of /<slug>/blocks/, never Featured's. */
const CATEGORY_ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** A title of at most 60 characters and a description of 50–160 (§2). */
function headerProblems(value: Record<string, unknown>): string[] {
    const found: string[] = [];
    const { title, description } = value;
    if (typeof title !== "string" || !title) found.push("title is required");
    else if (length(title) > LIMITS.title) {
        found.push(
            `title is ${length(title)} characters: at most ${LIMITS.title}`,
        );
    }
    if (typeof description !== "string" || !description) {
        found.push("description is required");
    } else {
        const wrong = descriptionLength(description);
        if (wrong) found.push(wrong);
    }
    return found;
}

/**
 * `blocks` (§2): `{ title, description, categories, featured }`, 1 or more
 * categories `{ id, title, description }` with unique ids (not `featured`),
 * 1 or more unique `featured` ids. What they name is blocksProblems'.
 */
function blocksPageProblems(
    blocks: unknown,
    projectAt: (key: string) => string,
): string[] {
    const where = projectAt("blocks");
    const found: string[] = [];
    const fail = (message: string) =>
        found.push(`${where}: blocks: ${message} (§2)`);
    if (!isObject(blocks)) {
        fail(
            `${JSON.stringify(blocks)} is not { "title", "description", "categories", "featured" }`,
        );
        return found;
    }
    const fields = ["title", "description", "categories", "featured"];
    for (const key of Object.keys(blocks)) {
        if (!fields.includes(key)) {
            fail(
                `"${key}" is not a field: title, description, categories and featured`,
            );
        }
    }
    for (const message of headerProblems(blocks)) fail(message);
    const { categories, featured } = blocks;
    if (!Array.isArray(categories) || categories.length === 0) {
        fail("categories must list at least one category");
    } else {
        const seen = new Set<string>();
        for (const category of categories as unknown[]) {
            if (!isObject(category)) {
                fail(
                    `the category ${JSON.stringify(category)} is not { "id", "title", "description" }`,
                );
                continue;
            }
            const { id } = category;
            const name =
                typeof id === "string" ? `"${id}"` : JSON.stringify(id);
            for (const key of Object.keys(category)) {
                if (!["id", "title", "description"].includes(key)) {
                    fail(
                        `category ${name}: "${key}" is not a field: id, title and description`,
                    );
                }
            }
            if (
                typeof id !== "string" ||
                !CATEGORY_ID.test(id) ||
                id === "featured"
            ) {
                fail(
                    `category ${name} is not an id: lowercase letters, digits and dashes, and not "featured"`,
                );
            } else if (seen.has(id)) {
                fail(`category "${id}" is listed twice`);
            } else {
                seen.add(id);
            }
            for (const message of headerProblems(category)) {
                fail(`category ${name}: ${message}`);
            }
        }
    }
    if (
        !Array.isArray(featured) ||
        featured.length === 0 ||
        featured.some((id) => typeof id !== "string" || !id)
    ) {
        fail("featured must list at least one block example id");
    } else {
        const seen = new Set<string>();
        for (const id of featured as string[]) {
            if (seen.has(id)) fail(`featured: "${id}" is listed twice`);
            seen.add(id);
        }
    }
    return found;
}

/**
 * The Blocks page against the manifests (§2): at least one block example,
 * a block in every category, `featured` naming block examples.
 */
function blocksProblems(
    declared: unknown,
    blocks: Map<string, ManifestBlock>,
    projectAt: (key: string) => string,
): string[] {
    if (!isObject(declared)) return [];
    const where = projectAt("blocks");
    if (blocks.size === 0) {
        return [
            `${where}: blocks: no manifest example is a block: the Blocks page needs at least one (an example's block, §2, §5.3)`,
        ];
    }
    const found: string[] = [];
    if (Array.isArray(declared.categories)) {
        for (const category of declared.categories as unknown[]) {
            if (!isObject(category) || typeof category.id !== "string") {
                continue;
            }
            const { id } = category;
            if (![...blocks.values()].some((b) => b.category === id)) {
                found.push(
                    `${where}: blocks: category "${id}" has no block: every category has at least one (§2)`,
                );
            }
        }
    }
    if (Array.isArray(declared.featured)) {
        for (const id of declared.featured as unknown[]) {
            if (typeof id === "string" && !blocks.has(id)) {
                found.push(
                    `${where}: blocks: featured "${id}" is not a block example (§2)`,
                );
            }
        }
    }
    return found;
}

// ─── From disk ──────────────────────────────────────────────────────────────

async function readJson<T>(file: string): Promise<T> {
    return JSON.parse(await readFile(file, "utf-8")) as T;
}

async function readJsonOr<T>(file: string, problems: string[], label: string) {
    try {
        return await readJson<T>(file);
    } catch (error) {
        problems.push(
            existsSync(file)
                ? `${label} is not JSON (${(error as Error).message})`
                : `${label} is missing`,
        );
        return null;
    }
}

export async function validateExport(dir: string): Promise<string[]> {
    const problems: string[] = [];
    const project = await readJsonOr<ProjectJson>(
        path.join(dir, "project.json"),
        problems,
        "project.json",
    );
    const projectSource = project
        ? await readFile(path.join(dir, "project.json"), "utf-8")
        : undefined;
    const config = await readJsonOr<DocsConfig>(
        path.join(dir, "docs", "config.json"),
        problems,
        "docs/config.json",
    );
    const examples = await readJsonOr<ExamplesJson>(
        path.join(dir, "examples.json"),
        problems,
        "examples.json",
    );
    if (!project || !config || !examples) return problems;

    const pages = new Map<string, string>();
    const strayDocs: string[] = [];
    for (const entry of await readdir(path.join(dir, "docs"), {
        recursive: true,
        withFileTypes: true,
    })) {
        if (!entry.isFile()) continue;
        const file = path
            .relative(
                path.join(dir, "docs"),
                path.join(entry.parentPath, entry.name),
            )
            .split(path.sep)
            .join("/");
        if (file.endsWith(".mdx")) {
            pages.set(
                file.slice(0, -4),
                await readFile(path.join(dir, "docs", file), "utf-8"),
            );
        } else if (file !== "config.json") {
            strayDocs.push(file);
        }
    }

    const embeds: ExportInput["embeds"] = new Map();
    const embedDir = path.join(dir, "embed");
    for (const framework of existsSync(embedDir)
        ? await readdir(embedDir)
        : []) {
        const appDir = path.join(embedDir, framework);
        const manifestFile = path.join(appDir, "manifest.json");
        const html = new Map<string, string>();
        for (const entry of await readdir(appDir, {
            recursive: true,
            withFileTypes: true,
        })) {
            if (!entry.isFile() || !entry.name.endsWith(".html")) continue;
            const file = path.join(entry.parentPath, entry.name);
            html.set(
                path.relative(appDir, file).split(path.sep).join("/"),
                await readFile(file, "utf-8"),
            );
        }
        embeds.set(framework, {
            html,
            manifest: existsSync(manifestFile)
                ? await readJsonOr<Manifest>(
                      manifestFile,
                      problems,
                      `embed/${framework}/manifest.json`,
                  )
                : null,
        });
    }

    let registry: ExportInput["registry"] = null;
    const registryDir = path.join(dir, "r");
    if (existsSync(registryDir)) {
        const index = await readJsonOr<{ items: RegistryItem[] }>(
            path.join(registryDir, "index.json"),
            problems,
            "r/index.json",
        );
        const items = new Map<string, RegistryItem>();
        for (const file of await readdir(registryDir)) {
            if (!file.endsWith(".json") || file === "index.json") continue;
            const item = await readJsonOr<RegistryItem>(
                path.join(registryDir, file),
                problems,
                `r/${file}`,
            );
            if (item) items.set(file.slice(0, -5), item);
        }
        registry = { index: index?.items ?? [], items };
    }

    return [
        ...problems,
        ...validate({
            project,
            projectSource,
            config,
            pages,
            strayDocs,
            examples,
            embeds,
            registry,
        }),
    ];
}

/**
 * The bases of an export (v1.8, §2, §5.6, §7): for every non-default base
 * project.json declares, `r/<base>/` lists the same items as `r/`, and
 * `embed/<framework>/<base>/` holds the app built for its own base, with the
 * same examples as `embed/<framework>/`, in the bases' framework only (v1.10:
 * the registry's first, React).
 */
export async function validateBases(dir: string): Promise<string[]> {
    const problems: string[] = [];
    const project = JSON.parse(
        await readFile(path.join(dir, "project.json"), "utf-8"),
    ) as ProjectJson;
    const bases = project.bases ?? [];
    if (bases.length === 0) return problems;
    if (bases.filter((base) => base.default).length !== 1) {
        problems.push(
            "project.json: bases: exactly one base is the default (§2)",
        );
    }
    const names = async (file: string, key: "items" | "examples") => {
        const full = path.join(dir, file);
        if (!existsSync(full)) {
            problems.push(`${file}: is missing (§5.6, §7)`);
            return undefined;
        }
        const value = JSON.parse(await readFile(full, "utf-8")) as Record<
            string,
            { name?: string; id?: string }[]
        >;
        return new Set(
            (value[key] ?? []).map((entry) => entry.name ?? entry.id),
        );
    };
    // v1.10: the bases are the registry's first framework's (§2, §5.6)
    const framework = registryFrameworkNames(project)[0] ?? "react";
    const items = await names("r/index.json", "items");
    const examples = await names(
        `embed/${framework}/manifest.json`,
        "examples",
    );
    // v1.9: every base declares the same blocks (§5.6), their items in every
    // base's registry (§5.3, §7)
    const blocksOf = async (file: string) => {
        const full = path.join(dir, file);
        if (!existsSync(full)) return undefined;
        const manifest = JSON.parse(await readFile(full, "utf-8")) as {
            examples?: { id: string; block?: ManifestBlock }[];
        };
        return new Map(
            (manifest.examples ?? []).map((entry) => [entry.id, entry.block]),
        );
    };
    const blocks = await blocksOf(`embed/${framework}/manifest.json`);
    const same = (a: Set<unknown> | undefined, b: Set<unknown> | undefined) =>
        !a || !b || (a.size === b.size && [...a].every((name) => b.has(name)));
    for (const base of bases.filter((entry) => !entry.default)) {
        const baseItems = await names(`r/${base.name}/index.json`, "items");
        if (!same(items, baseItems)) {
            problems.push(
                `r/${base.name}/index.json: the base "${base.name}" has other items than r/index.json (§7)`,
            );
        }
        const app = `embed/${framework}/${base.name}`;
        const baseExamples = await names(`${app}/manifest.json`, "examples");
        if (!same(examples, baseExamples)) {
            problems.push(
                `${app}/manifest.json: the base "${base.name}" has other examples than embed/${framework}/ (§5.6)`,
            );
        }
        const baseBlocks = await blocksOf(`${app}/manifest.json`);
        for (const [id, own] of baseBlocks ?? []) {
            if (!blocks?.has(id)) continue;
            const theirs = blocks.get(id);
            if (
                own?.category !== theirs?.category ||
                own?.item !== theirs?.item
            ) {
                problems.push(
                    `${app}/manifest.json: example "${id}": the base "${base.name}" declares another block than the default base's (${JSON.stringify(own ?? null)}, not ${JSON.stringify(theirs ?? null)}): every base declares the same blocks (§5.6)`,
                );
            }
        }
        for (const [id, block] of blocks ?? []) {
            if (block && baseItems && !baseItems.has(block.item)) {
                problems.push(
                    `r/${base.name}/index.json: example "${id}": block item "${block.item}" is not in r/${base.name}/: the install command names it (§5.3, §7)`,
                );
            }
        }
        const index = path.join(dir, app, "index.html");
        if (existsSync(index)) {
            const html = await readFile(index, "utf-8");
            const outside = [...html.matchAll(/\b(?:src|href)="(\/[^"]*)"/g)]
                .map((match) => match[1] ?? "")
                .find(
                    (url) =>
                        !url.startsWith("//") &&
                        !url.includes(`/embed/${framework}/${base.name}/`),
                );
            if (outside) {
                problems.push(
                    `${app}/index.html: "${outside}" is outside the base's app: build it for embed/${framework}/${base.name}/ (§5.6)`,
                );
            }
        } else {
            problems.push(`${app}/index.html: is missing (§5.6)`);
        }
    }
    return problems;
}

/**
 * The frameworks of an export (v1.10, §2, §5.3, §7): for every framework of
 * `registry.frameworks` but the first, `r/<framework>/index.json` lists the
 * same items as `r/index.json`, each once, each with its file, and every
 * block's item. And, this project's own rule (strict parity, AGENTS.md
 * "Frameworks"), every framework's manifest lists the default's example ids.
 */
export async function validateFrameworks(dir: string): Promise<string[]> {
    const problems: string[] = [];
    const project = JSON.parse(
        await readFile(path.join(dir, "project.json"), "utf-8"),
    ) as ProjectJson;
    const others = registryFrameworkNames(project).slice(1);
    const readNames = async (file: string, key: "items" | "examples") => {
        const full = path.join(dir, file);
        if (!existsSync(full)) {
            problems.push(`${file}: is missing (§5, §7)`);
            return undefined;
        }
        const value = JSON.parse(await readFile(full, "utf-8")) as Record<
            string,
            { name?: string; id?: string; block?: ManifestBlock }[]
        >;
        return value[key] ?? [];
    };
    const items = new Set(
        (await readNames("r/index.json", "items"))?.map((item) => item.name),
    );
    const examples = await readNames(
        `embed/${project.defaultFramework}/manifest.json`,
        "examples",
    );
    const blockItems = new Map(
        (examples ?? []).flatMap((entry) =>
            entry.block ? [[entry.id ?? "", entry.block.item] as const] : [],
        ),
    );
    for (const framework of others) {
        const root = `r/${framework}`;
        const listed = await readNames(`${root}/index.json`, "items");
        if (!listed) continue;
        const own = new Set<string>();
        for (const item of listed) {
            const name = item.name ?? "";
            if (own.has(name)) {
                problems.push(
                    `${root}/index.json: "${name}" is listed twice (§7)`,
                );
            }
            own.add(name);
            if (!existsSync(path.join(dir, root, `${name}.json`))) {
                problems.push(
                    `${root}/${name}.json: is missing: ${root}/index.json lists it (§7)`,
                );
            }
        }
        for (const name of items) {
            if (!own.has(name ?? "")) {
                problems.push(
                    `${root}/index.json: the framework "${framework}" has no item "${name}": every framework has r/'s items (§7)`,
                );
            }
        }
        for (const name of own) {
            if (!items.has(name)) {
                problems.push(
                    `${root}/index.json: the framework "${framework}" has an item r/ lacks, "${name}" (§7)`,
                );
            }
        }
        for (const [id, item] of blockItems) {
            if (!own.has(item)) {
                problems.push(
                    `${root}/index.json: example "${id}": block item "${item}" is not in ${root}/: the install command names it (§5.3, §7)`,
                );
            }
        }
    }
    const ids = new Set((examples ?? []).map((entry) => entry.id));
    for (const framework of project.frameworks ?? []) {
        if (framework === project.defaultFramework) continue;
        const own = await readNames(
            `embed/${framework}/manifest.json`,
            "examples",
        );
        if (!own) continue;
        const theirs = new Set(own.map((entry) => entry.id));
        const missing = [...ids].filter((id) => !theirs.has(id));
        const extra = [...theirs].filter((id) => !ids.has(id));
        if (missing.length > 0 || extra.length > 0) {
            problems.push(
                `embed/${framework}/manifest.json: other examples than embed/${project.defaultFramework}/ (${[
                    ...missing.map((id) => `missing "${id}"`),
                    ...extra.map((id) => `extra "${id}"`),
                ].join(
                    ", ",
                )}): every framework has every example (AGENTS.md "Frameworks")`,
            );
        }
    }
    return problems;
}
