import { parseAst } from "rolldown/parseAst";
import type { Framework } from "../frameworks.ts";
import { dataSlots, exportShape } from "./bases-parity.ts";

// What tests/frameworks.test.ts compares between an item in the default
// framework (React) and the same item in another framework (frameworks.ts):
//
// - its public names: every exported value, and every member of an exported
//   namespace (`Card.Root`). Vue names them alike (`Card.Root` is an SFC in
//   the `Card` object of the item's index.ts). Angular has no namespace
//   object a template can use, so a member is an exported directive or
//   component class named after it (`Card.Root` → `CardRoot`, or the
//   member's own exported name when React exports it too: `AtomsFields.Input`
//   → `Input`), and the namespace is an exported array of them, in
//   SCREAMING_SNAKE (`CARD`), for a component's `imports`. React's `use*`
//   functions are Angular's `inject*` (its injection functions). Types are
//   not compared: each framework types its parts its own way.
// - the `data-slot` names it renders, in JSX, in a Vue template or an
//   Angular host binding;
// - the family members it composes (`foundation.raised()`, `field.row()`).
//
// A difference a framework decided on purpose is an IDIOM (frameworks.ts),
// with its reason; anything else is a missing or an extra part.

type Node = { type: string; [key: string]: unknown };

function isNode(value: unknown): value is Node {
    return (
        typeof value === "object" &&
        value !== null &&
        typeof (value as Node).type === "string"
    );
}

function name(key: unknown): string | undefined {
    if (!isNode(key)) return undefined;
    if (key.type === "Identifier") return key.name as string;
    if (key.type === "Literal") return String(key.value);
    return undefined;
}

function unwrap(init: unknown): unknown {
    let node = init;
    while (
        isNode(node) &&
        (node.type === "TSAsExpression" ||
            node.type === "TSSatisfiesExpression")
    ) {
        node = node.expression;
    }
    return node;
}

export type ItemFile = { path: string; source: string };

/** An exported namespace: its members, each with the identifier it holds, and its kind. */
type Namespace = {
    /** `object`: `{ Root, ... }`; `assign`: `Object.assign(fn, { ... })`, a function with members. */
    kind: "object" | "assign";
    members: Map<string, string | undefined>;
};

function namespaceOf(init: unknown): Namespace | undefined {
    const node = unwrap(init);
    if (!isNode(node)) return undefined;
    const collect = (
        object: unknown,
        into: Map<string, string | undefined>,
    ) => {
        const value = unwrap(object);
        if (!isNode(value) || value.type !== "ObjectExpression") return;
        for (const property of value.properties as Node[]) {
            if (property.type !== "Property") continue;
            const key = name(property.key);
            if (key) into.set(key, name(property.value));
        }
    };
    if (node.type === "ObjectExpression") {
        const members = new Map<string, string | undefined>();
        collect(node, members);
        // An object of parts holds identifiers (`{ Root: CardRoot }`); one of
        // literals (`{ collisionPadding: 5 }`, a map of class strings) is a
        // plain value, exported as it is in every framework.
        const parts = (node.properties as Node[]).every(
            (property) =>
                property.type === "Property" &&
                isNode(property.value) &&
                property.value.type === "Identifier",
        );
        return parts ? { kind: "object", members } : undefined;
    }
    if (
        node.type === "CallExpression" &&
        isNode(node.callee) &&
        node.callee.type === "MemberExpression" &&
        name((node.callee as Node).property) === "assign"
    ) {
        const members = new Map<string, string | undefined>();
        for (const argument of (node.arguments as Node[]).slice(1)) {
            collect(argument, members);
        }
        return { kind: "assign", members };
    }
    return undefined;
}

function parse(source: string, file: string): Node {
    return parseAst(
        source,
        { lang: file.endsWith(".ts") ? "ts" : "tsx" },
        file,
    ) as unknown as Node;
}

/** The namespaces a file declares (exported or not), by local name. */
function namespaces(source: string, file: string): Map<string, Namespace> {
    const found = new Map<string, Namespace>();
    for (const statement of parse(source, file).body as Node[]) {
        const declaration =
            statement.type === "ExportNamedDeclaration"
                ? (statement.declaration as Node | null)
                : statement;
        if (declaration?.type !== "VariableDeclaration") continue;
        for (const declarator of declaration.declarations as Node[]) {
            const local = name(declarator.id);
            const namespace = namespaceOf(declarator.init);
            if (local && namespace) found.set(local, namespace);
        }
    }
    return found;
}

/** The identifiers of every exported array (`export const CARD = [CardRoot, ...] as const`). */
export function exportedArrays(
    source: string,
    file = "file.ts",
): Map<string, string[]> {
    const arrays = new Map<string, string[]>();
    for (const statement of parse(source, file).body as Node[]) {
        if (statement.type !== "ExportNamedDeclaration") continue;
        const declaration = statement.declaration as Node | null;
        if (declaration?.type !== "VariableDeclaration") continue;
        for (const declarator of declaration.declarations as Node[]) {
            const local = name(declarator.id);
            const init = unwrap(declarator.init);
            if (!local || !isNode(init) || init.type !== "ArrayExpression")
                continue;
            arrays.set(
                local,
                (init.elements as unknown[]).flatMap((element) => {
                    const id = name(element);
                    return id ? [id] : [];
                }),
            );
        }
    }
    return arrays;
}

const SCRIPT = /\.(?:tsx?|mts)$/;

/** The values a set of files exports: names and `Namespace.member`s, types left out. Sorted. */
export function valueShape(files: ItemFile[]): string[] {
    const shape = new Set<string>();
    for (const { path, source } of files) {
        if (!SCRIPT.test(path)) continue;
        for (const entry of exportShape(source, path)) {
            if (!entry.startsWith("type ") && !entry.startsWith("* from"))
                shape.add(entry);
        }
    }
    return [...shape].sort();
}

/** `ButtonGroup` → `BUTTON_GROUP`. */
export function screamingSnake(value: string): string {
    return value
        .replace(/([a-z0-9])([A-Z])/g, "$1_$2")
        .replace(/([A-Z])([A-Z][a-z])/g, "$1_$2")
        .toUpperCase();
}

/** React's `useDirection` → Angular's `injectDirection`. */
function angularName(value: string): string {
    return /^use[A-Z]/.test(value) ? `inject${value.slice(3)}` : value;
}

/**
 * What an item's Angular files must export, from its React files: every
 * value (a `use*` as `inject*`), a namespace object as its SCREAMING_SNAKE
 * array, and each member as a class. Each entry is `Name`, or
 * `ARRAY[Member]` for a class the array must hold.
 */
export function angularShape(reactFiles: ItemFile[]): string[] {
    const exported = new Set(
        valueShape(reactFiles).filter((entry) => !entry.includes(".")),
    );
    const declared = new Map<string, Namespace>();
    for (const { path, source } of reactFiles) {
        if (!SCRIPT.test(path)) continue;
        for (const [local, namespace] of namespaces(source, path)) {
            declared.set(local, namespace);
        }
    }
    const shape = new Set<string>();
    for (const entry of valueShape(reactFiles)) {
        const [owner = "", member] = entry.split(".");
        const namespace = declared.get(owner);
        if (member === undefined) {
            shape.add(
                namespace?.kind === "object"
                    ? screamingSnake(owner)
                    : angularName(owner),
            );
            continue;
        }
        if (!namespace) {
            // A member of a plain object (no namespace of parts): the object
            // is the export.
            shape.add(angularName(owner));
            continue;
        }
        const held = namespace.members.get(member);
        const part = held && exported.has(held) ? held : `${owner}${member}`;
        shape.add(part);
        if (namespace.kind === "object") {
            shape.add(`${screamingSnake(owner)}[${part}]`);
        }
    }
    return [...shape].sort();
}

/** What an item's Angular files do export, in angularShape's terms. */
export function angularExports(files: ItemFile[]): string[] {
    const shape = new Set(
        valueShape(files).filter((entry) => !entry.includes(".")),
    );
    for (const { path, source } of files) {
        if (!SCRIPT.test(path)) continue;
        for (const [array, members] of exportedArrays(source, path)) {
            // A namespace's array is SCREAMING_SNAKE (`CARD`); another
            // exported array (`CollapsiblePrimitive`) is a plain value.
            if (!/^[A-Z][A-Z0-9_]*$/.test(array)) continue;
            for (const member of members) shape.add(`${array}[${member}]`);
        }
    }
    return [...shape].sort();
}

// ─── data-slot and families ─────────────────────────────────────────────────

/**
 * Comments out: they may name a slot or a member they do not render. A
 * whole-line `//` comment goes first, so a `/*` it quotes (`"image/*"`)
 * opens no block comment.
 */
export function code(source: string): string {
    return source
        .replace(/<!--[\s\S]*?-->/g, "")
        .replace(/^[ \t]*\/\/.*$/gm, "")
        .replace(/\/\*[\s\S]*?\*\//g, "")
        .replace(/(^|[^:"'`])\/\/.*$/gm, "$1");
}

const SLOT = /["']?data-slot["']?\s*[:=]\s*["'`]([\w-]+)["'`]/g;

/** Every static `data-slot` a file renders: JSX, a Vue template or an Angular host binding. Sorted. */
export function slotsOf(file: ItemFile): string[] {
    if (
        /\.tsx?$/.test(file.path) &&
        !/@(?:Component|Directive)\(/.test(file.source)
    ) {
        return dataSlots(file.source, file.path);
    }
    return [
        ...new Set(
            [...code(file.source).matchAll(SLOT)].flatMap(([, slot]) =>
                slot ? [slot] : [],
            ),
        ),
    ].sort();
}

/** Every `<family>.<member>(` a file composes, for the families given. Sorted. */
export function familyMembersOf(
    source: string,
    families: ReadonlySet<string>,
): string[] {
    const found = new Set<string>();
    for (const [, family, member] of code(source).matchAll(
        /(?<![\w.$])([a-z]\w*)\.([a-zA-Z]\w*)\(/g,
    )) {
        if (family && member && families.has(family))
            found.add(`${family}.${member}`);
    }
    return [...found].sort();
}

// ─── Imports ────────────────────────────────────────────────────────────────

const IMPORT =
    /(?:from\s+|import\s*\(\s*|import\s+)["']([^"']+)["']|@import\s+["']([^"']+)["']/g;

export function importsOf(source: string): string[] {
    return [...code(source).matchAll(IMPORT)].flatMap(([, a, b]) => {
        const specifier = a ?? b;
        return specifier ? [specifier] : [];
    });
}

/**
 * A framework's file importing another framework's package, or a shared
 * file a non-default framework ships that holds a framework (a `.tsx`, a
 * `.vue`, or an import of any framework's package).
 */
export function frameworkImportProblems(input: {
    frameworks: Framework[];
    /** Files under registry/frameworks/<framework>/, by framework, path → source. */
    own: Map<string, Map<string, string>>;
    /** The shared files the non-default frameworks ship, path → source. */
    shared: Map<string, string>;
}): string[] {
    const problems: string[] = [];
    for (const framework of input.frameworks) {
        const files = input.own.get(framework.name);
        if (!files) continue;
        for (const [file, source] of files) {
            for (const specifier of importsOf(source)) {
                const owner = input.frameworks.find(
                    (other) =>
                        other !== framework && other.packages.test(specifier),
                );
                if (owner) {
                    problems.push(
                        `registry/frameworks/${framework.name}/${file} imports "${specifier}", a ${owner.title} package`,
                    );
                }
            }
            if (
                !framework.extensions.some((extension) =>
                    file.endsWith(extension),
                ) &&
                !/\.(?:css|json|html)$/.test(file)
            ) {
                problems.push(
                    `registry/frameworks/${framework.name}/${file} is not a ${framework.title} source (${framework.extensions.join(", ")})`,
                );
            }
        }
    }
    for (const [file, source] of input.shared) {
        if (/\.(?:tsx|jsx|vue)$/.test(file)) {
            problems.push(
                `${file} is shared with every framework and must hold none: a .ts, .css or .html file`,
            );
        }
        for (const specifier of importsOf(source)) {
            const owner = input.frameworks.find((framework) =>
                framework.packages.test(specifier),
            );
            if (owner) {
                problems.push(
                    `${file} is shared with every framework and imports "${specifier}", a ${owner.title} package`,
                );
            }
        }
    }
    return problems;
}

// ─── The checks ─────────────────────────────────────────────────────────────

/**
 * Every item of the registry is ported to the framework (its manifest lists
 * it) or pending, never both; nothing else is on either list.
 */
export function coverageProblems(input: {
    framework: string;
    items: string[];
    ported: string[];
    pending: readonly string[];
}): string[] {
    const problems: string[] = [];
    const known = new Set(input.items);
    const ported = new Set(input.ported);
    const pending = new Set(input.pending);
    for (const item of input.items) {
        if (!ported.has(item) && !pending.has(item))
            problems.push(
                `${input.framework}: "${item}" is neither ported nor pending`,
            );
        if (ported.has(item) && pending.has(item))
            problems.push(
                `${input.framework}: "${item}" is ported and still pending: remove it from frameworks-pending.ts`,
            );
    }
    for (const item of [...ported, ...pending])
        if (!known.has(item))
            problems.push(
                `${input.framework}: "${item}" is not an item of registry.json`,
            );
    if (pending.size !== input.pending.length)
        problems.push(`${input.framework}: the pending list repeats an item`);
    return problems;
}

/**
 * One item's differences between React's files and another framework's:
 * its public names (with the framework's idioms for that item), its
 * `data-slot` names and the family members it composes.
 */
export function itemParityProblems(input: {
    framework: string;
    item: string;
    react: ItemFile[];
    other: ItemFile[];
    families: ReadonlySet<string>;
    omits?: string[];
    adds?: string[];
}): string[] {
    const problems: string[] = [];
    const where = `${input.framework}/${input.item}`;
    const compare = (what: string, react: string[], other: string[]) => {
        for (const entry of react.filter((e) => !other.includes(e)))
            problems.push(
                `${where}: ${what} "${entry}" is missing (React has it)`,
            );
        for (const entry of other.filter((e) => !react.includes(e)))
            problems.push(`${where}: ${what} "${entry}" is not in React`);
    };
    const omits = new Set(input.omits ?? []);
    const expected = (
        input.framework === "angular"
            ? angularShape(input.react)
            : valueShape(input.react)
    ).filter((entry) => !omits.has(entry));
    const actual = (
        input.framework === "angular"
            ? angularExports(input.other)
            : valueShape(input.other)
    ).filter((entry) => !(input.adds ?? []).includes(entry));
    compare("export", expected, actual);
    const union = (files: ItemFile[], read: (file: ItemFile) => string[]) =>
        [...new Set(files.flatMap(read))].sort();
    compare(
        "data-slot",
        union(input.react, slotsOf),
        union(input.other, slotsOf),
    );
    compare(
        "family member",
        union(input.react, (file) =>
            familyMembersOf(file.source, input.families),
        ),
        union(input.other, (file) =>
            familyMembersOf(file.source, input.families),
        ),
    );
    return problems;
}

/**
 * Angular's selectors: every directive and component is an attribute on the
 * consumer's element, `[fui<ClassName>]` (`CardRoot` → `[fuiCardRoot]`), so a
 * part's selector is found from its namespace member.
 */
export function angularSelectorProblems(file: ItemFile): string[] {
    const problems: string[] = [];
    for (const match of file.source.matchAll(
        /@(Directive|Component)\(\{[\s\S]*?selector:\s*["'`]([^"'`]+)["'`][\s\S]*?\}\)\s*export\s+(?:default\s+)?class\s+(\w+)/g,
    )) {
        const [, , selector, className] = match;
        if (selector !== `[fui${className}]`) {
            problems.push(
                `${file.path}: ${className}'s selector is "${selector}", not "[fui${className}]"`,
            );
        }
    }
    return problems;
}
