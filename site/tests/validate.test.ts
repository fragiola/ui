import { readFileSync } from "node:fs";
import {
    mkdir,
    mkdtemp,
    readdir,
    readFile,
    rm,
    writeFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { BLOCKS, exampleBlock } from "../../examples/shared/src/meta/blocks.ts";
import { LEVELS, THEMES } from "../../examples/shared/src/meta/gallery.ts";
import { PROJECT } from "../scripts/project.ts";
import {
    type DocsConfig,
    type ExportInput,
    type Manifest,
    validate,
    validateBases,
    validateExport,
    validateFrameworks,
} from "../scripts/validate.ts";

const ROOT = path.resolve(import.meta.dirname, "../..");

// The example list, imported by a path TypeScript does not follow: the list
// references the example files, which belong to the React app's typecheck
// (and its `#/` paths), not to this package's.
type ExampleMeta = Omit<Manifest["examples"][number], "files" | "registry">;
const LIST = path.join(ROOT, "examples/react/src/examples/index.ts");
const { examples } = (await import(LIST)) as {
    examples: Array<ExampleMeta & { load: unknown }>;
};

// ─── The real pages ─────────────────────────────────────────────────────────
// site/docs against the example list and the registry as they are in the
// sources — the same checks site:export runs on its output, without building
// anything, so a broken link or an unknown component fails `pnpm test`.

async function readPages(): Promise<Map<string, string>> {
    const docs = path.join(ROOT, "site", "docs");
    const pages = new Map<string, string>();
    for (const file of await readdir(docs, { recursive: true })) {
        if (!file.endsWith(".mdx")) continue;
        pages.set(
            file.slice(0, -4).split(path.sep).join("/"),
            await readFile(path.join(docs, file), "utf-8"),
        );
    }
    return pages;
}

describe("site/docs", () => {
    it("is a valid export with the real examples and registry", async () => {
        const registryJson = JSON.parse(
            await readFile(
                path.join(ROOT, "packages/registry/registry.json"),
                "utf-8",
            ),
        ) as {
            items: Array<{ name: string; registryDependencies?: string[] }>;
        };
        const manifest: Manifest = {
            files: Object.fromEntries(
                examples.map((e) => [
                    `${e.id}.tsx`,
                    { lang: "tsx", content: "" },
                ]),
            ),
            examples: examples.map(({ load: _load, ...meta }) => ({
                ...meta,
                files: [`${meta.id}.tsx`],
                // as build-manifest.ts writes it (v1.9 §5.3)
                ...(meta.level === "blocks"
                    ? { block: exampleBlock(meta.id) }
                    : {}),
            })),
        };
        const problems = validate({
            project: PROJECT,
            config: JSON.parse(
                await readFile(
                    path.join(ROOT, "site/docs/config.json"),
                    "utf-8",
                ),
            ) as DocsConfig,
            pages: await readPages(),
            strayDocs: [],
            examples: {
                levels: [...LEVELS],
                themes: THEMES.map((t) => ({ ...t })),
            },
            // the app's HTML as vite takes it: what lands in embed/react/
            embeds: new Map([
                [
                    "react",
                    {
                        html: new Map([
                            [
                                "index.html",
                                await readFile(
                                    path.join(
                                        ROOT,
                                        "examples/react/index.html",
                                    ),
                                    "utf-8",
                                ),
                            ],
                            ...(
                                ["create.html", "create-preview.html"] as const
                            ).map(
                                (name) =>
                                    [
                                        name,
                                        readFileSync(
                                            path.join(
                                                ROOT,
                                                "examples/react",
                                                name,
                                            ),
                                            "utf-8",
                                        ),
                                    ] as [string, string],
                            ),
                        ]),
                        manifest,
                    },
                ],
                // v1.10: Vue and Angular, every example (strict parity)
                ...(["vue", "angular"] as const).map(
                    (framework) =>
                        [
                            framework,
                            {
                                html: new Map([
                                    [
                                        "index.html",
                                        readFileSync(
                                            path.join(
                                                ROOT,
                                                `examples/${framework}/index.html`,
                                            ),
                                            "utf-8",
                                        ),
                                    ],
                                ]),
                                manifest,
                            },
                        ] as const,
                ),
            ]),
            registry: {
                index: registryJson.items,
                items: new Map(registryJson.items.map((i) => [i.name, i])),
            },
        });
        expect(problems).toEqual([]);
    });

    // v1.10: the installation page shows each framework's own command, the
    // one project.json declares, inside that framework's block.
    it("shows each framework's install command on the installation page", async () => {
        const page = (await readPages()).get("getting-started/installation");
        const blocks = [
            ...(page ?? "").matchAll(
                /<Framework name="([a-z]+)">([\s\S]*?)<\/Framework>/g,
            ),
        ].map(([, name = "", body = ""]) => ({ name, body }));
        const commands = PROJECT.registry?.frameworks ?? {};
        expect(Object.keys(commands)).toEqual(["react", "vue", "angular"]);
        for (const [framework, { command }] of Object.entries(commands)) {
            const text = command
                .replace("{namespace}", "@fragiola")
                .replace("{name}", "text");
            const own = blocks.filter((block) => block.name === framework);
            expect(
                own.some((block) => block.body.includes(text)),
                `${framework}: ${text}`,
            ).toBe(true);
            for (const block of blocks.filter((b) => b.name !== framework)) {
                expect(block.body, `${block.name}`).not.toContain(text);
            }
        }
    });

    // A block is on fragiola.com's Blocks page (v1.9 §2), not in the
    // gallery: no docs page has to embed it.
    it("has one example per component page, and uses every gallery example", async () => {
        const pages = await readPages();
        const used = new Set(
            [...pages.values()].flatMap((source) =>
                [...source.matchAll(/<Example\s+id="([^"]+)"/g)].map(
                    ([, id]) => id,
                ),
            ),
        );
        expect([...used].sort()).toEqual(
            examples
                .filter((e) => e.level !== "blocks")
                .map((e) => e.id)
                .sort(),
        );
    });

    // The Blocks page shows every block: each registry:block item has an
    // example of level blocks, of the same id, whose prefix is a declared
    // category, and every example of level blocks is such an item.
    it("gives every block item an example and a category", async () => {
        const registryJson = JSON.parse(
            await readFile(
                path.join(ROOT, "packages/registry/registry.json"),
                "utf-8",
            ),
        ) as { items: Array<{ name: string; type: string }> };
        const items = registryJson.items
            .filter((item) => item.type === "registry:block")
            .map((item) => item.name)
            .sort();
        const blockExamples = examples
            .filter((e) => e.level === "blocks")
            .map((e) => e.id)
            .sort();
        expect(blockExamples).toEqual(items);
        expect(items).toHaveLength(28);
        for (const id of items) {
            expect(exampleBlock(id)).toEqual({
                category: id.replace(/-\d+$/, ""),
                item: id,
            });
        }
        expect(BLOCKS.categories.map((c) => c.id)).toEqual([
            "authentication",
            "application-shell",
            "dashboard",
            "builder",
            "data",
            "project",
            "communication",
            "settings",
            "onboarding",
            "scheduling",
        ]);
        expect(BLOCKS.featured).toEqual([
            "dashboard-01",
            "builder-01",
            "builder-03",
            "scheduling-02",
            "project-01",
        ]);
        expect(() => exampleBlock("login-01")).toThrow(
            '"login" is not a category of examples/shared/src/meta/blocks.ts',
        );
    });
});

// ─── The validator ──────────────────────────────────────────────────────────
// A minimal valid export, then one violation at a time.

/** A description of 50–160 characters (v1.2, §3.2). */
const DESCRIPTION =
    "A description long enough to be a page's lead and its meta description.";

/** The embed app's page, noindex (v1.2, §5.1). */
const EMBED_HTML = `<!doctype html>
<html lang="en">
    <head>
        <meta charset="UTF-8" />
        <meta name="robots" content="noindex" />
    </head>
    <body></body>
</html>
`;

function fixture(): ExportInput {
    const manifest: Manifest = {
        files: { "button.tsx": { lang: "tsx", content: "" } },
        examples: [
            {
                id: "button",
                title: "Button",
                description: "A button.",
                level: "atoms",
                order: 1,
                features: [],
                docs: "/docs/atoms/button#usage",
                layout: "flow",
                height: 200,
                files: ["button.tsx"],
                registry: ["button"],
            },
        ],
    };
    // No Blocks page: the v1.9 cases add one with withBlocks().
    const { blocks: _blocks, ...project } = PROJECT;
    return {
        project,
        config: {
            sections: [
                {
                    label: "Atoms",
                    collapsible: true,
                    defaultOpen: true,
                    pages: [
                        { label: "Button", path: "atoms/button" },
                        {
                            label: "Issues",
                            href: "https://github.com/fragiola/ui/issues",
                            external: true,
                        },
                    ],
                },
            ],
        },
        pages: new Map([
            ["index", LANDING],
            [
                "atoms/button",
                `---\ntitle: "Button"\ndescription: "${DESCRIPTION}"\n---\n\n<InstallCommand item="button" />\n\n<Example id="button" />\n\n## Usage\n\nSee [usage](#usage), [the gallery](/examples/button) and [home](/).\n\n\`\`\`tsx title="button.tsx"\n<Button />\n\`\`\`\n\n<Callout type="warn" title="Note">Text.</Callout>\n\n<Cards>\n  <Card title="Usage" href="/docs/atoms/button#usage" />\n</Cards>\n`,
            ],
        ]),
        strayDocs: [],
        examples: {
            levels: [{ id: "atoms", title: "Atoms" }],
            themes: [
                { name: "light", title: "Light", scheme: "light" },
                { name: "dark", title: "Dark", scheme: "dark" },
            ],
        },
        embeds: new Map([
            [
                "react",
                {
                    html: new Map([
                        ["index.html", EMBED_HTML],
                        ["create.html", EMBED_HTML],
                        ["create-preview.html", EMBED_HTML],
                    ]),
                    manifest,
                },
            ],
            // v1.10: Vue and Angular, the same examples (one manifest
            // object: a case that changes React's changes theirs)
            ...(["vue", "angular"] as const).map(
                (framework) =>
                    [
                        framework,
                        {
                            html: new Map([["index.html", EMBED_HTML]]),
                            manifest,
                        },
                    ] as const,
            ),
        ]),
        registry: {
            index: [{ name: "button" }, { name: "cn" }],
            items: new Map([
                [
                    "button",
                    { name: "button", registryDependencies: ["@fragiola/cn"] },
                ],
                ["cn", { name: "cn" }],
            ]),
        },
    };
}

// Every piece of the v1.1 landing vocabulary, once.
const LANDING = `---
title: "Fragiola UI — the fixture's landing"
description: "${DESCRIPTION}"
layout: "landing"
---

<Hero
    eyebrow="Kicker"
    title="UI"
    background="grid"
    actions={[
        { label: "Docs", href: "/docs/atoms/button", variant: "primary", icon: "arrow" },
        { label: "Browse {examples} examples", href: "/examples", variant: "ghost" },
        { label: "GitHub", href: "https://github.com/fragiola/ui", icon: "external" },
    ]}
/>

<Example id="button" variant="showcase" theme="dark" label="Two themes:" />

<Section eyebrow="Why" title="Reasons" description="A lead.">
    <Features numbered columns={3}>
        <Feature title="One">
            Body with **markdown**.
        </Feature>
        <Feature title="Two">Body.</Feature>
    </Features>

    <Pills items={["a", "b"]} />

    <Pills items={["c"]} strike />
</Section>

<Example id="button" variant="bleed" />
`;

const landing = (body: string) => (i: ExportInput) => {
    i.pages.set(
        "index",
        `---\ntitle: "Fragiola UI — a landing"\ndescription: "${DESCRIPTION}"\nlayout: "landing"\n---\n\n${body}\n`,
    );
};

function withPage(input: ExportInput, page: string, body: string) {
    input.pages.set(
        page,
        `---\ntitle: "T"\ndescription: "${DESCRIPTION}"\n---\n\n${body}\n`,
    );
    return input;
}

const button = (body: string) => (i: ExportInput) =>
    withPage(i, "atoms/button", body);

describe("validate", () => {
    it("accepts a valid export", () => {
        expect(validate(fixture())).toEqual([]);
    });

    // A block's example shows its own file, then the block's as installed
    // (§5.3 allows several files, entry first; examples/react's
    // scripts/block-files.ts).
    it("accepts a block example that shows several files", () => {
        const input = fixture();
        const manifest = input.embeds.get("react")?.manifest;
        const entry = manifest?.examples[0];
        if (!manifest || !entry) throw new Error("fixture");
        const block = "components/blocks/login-01/login-01.tsx";
        manifest.files[block] = { lang: "tsx", content: "" };
        manifest.files["components/blocks/login-01/data.ts"] = {
            lang: "ts",
            content: "",
        };
        entry.files = [
            "button.tsx",
            block,
            "components/blocks/login-01/data.ts",
        ];
        expect(validate(input)).toEqual([]);
    });

    it("rejects a block file the example lists but the manifest lacks, and one no example shows", () => {
        const input = fixture();
        const manifest = input.embeds.get("react")?.manifest;
        const entry = manifest?.examples[0];
        if (!manifest || !entry) throw new Error("fixture");
        manifest.files["components/blocks/login-01/data.ts"] = {
            lang: "ts",
            content: "",
        };
        entry.files = ["button.tsx", "components/blocks/login-01/login-01.tsx"];
        // the three frameworks share the fixture's manifest
        expect(validate(input)).toEqual(
            ["react", "vue", "angular"].flatMap((framework) => [
                `embed/${framework}/manifest.json: "button": file "components/blocks/login-01/login-01.tsx" is not in files`,
                `embed/${framework}/manifest.json: file "components/blocks/login-01/data.ts" is shown by no example`,
            ]),
        );
    });

    const cases: Array<[string, (i: ExportInput) => void, RegExp]> = [
        [
            "a contract mismatch",
            (i) => {
                i.project.contract = 0;
            },
            /contract 0/,
        ],
        [
            "a relative link",
            button("[x](../atoms/button.mdx)"),
            /relative links are not allowed/,
        ],
        [
            "a link to a missing page",
            button("[x](/docs/atoms/nope)"),
            /no page "atoms\/nope"/,
        ],
        [
            "a link to a missing anchor",
            button("## Usage\n\n[x](/docs/atoms/button#nope)"),
            /no heading "nope"/,
        ],
        [
            "a link to a missing example",
            button("[x](/examples/nope)"),
            /no example "nope"/,
        ],
        [
            "a link that is none of page, anchor, example",
            button("[x](/r/button.json)"),
            /not a page, an anchor or an example/,
        ],
        [
            "a component outside the vocabulary",
            button('<ComponentPreview name="x" />'),
            /<ComponentPreview> is not in the vocabulary/,
        ],
        [
            "raw HTML elements",
            button("<div>x</div>"),
            /<div> is not in the vocabulary/,
        ],
        [
            "an unknown prop",
            button('<Example id="button" name="x" />'),
            /has no prop "name"/,
        ],
        ["a missing required prop", button("<InstallCommand />"), /needs item/],
        [
            "a value outside an enum",
            button('<Callout type="tip">x</Callout>'),
            /one of info, warn, danger/,
        ],
        [
            "an example that is not in the manifest",
            button('<Example id="nope" />'),
            /<Example id="nope"> is not in the react manifest/,
        ],
        [
            "an example theme that does not exist",
            button('<Example id="button" theme="sepia" />'),
            /theme="sepia"> is not in examples.json/,
        ],
        [
            "an install command for a missing item",
            button('<InstallCommand item="nope" />'),
            /item="nope"> is not in r\//,
        ],
        [
            "a Card href that does not resolve",
            button('<Cards><Card title="x" href="/docs/nope" /></Cards>'),
            /<Card href="\/docs\/nope"> — no page/,
        ],
        [
            "a Hero outside the landing",
            button('<Hero title="x" />'),
            /belongs on the landing only/,
        ],
        [
            "a Section outside the landing",
            button('<Section title="x" />'),
            /<Section> belongs on the landing only/,
        ],
        [
            "a Feature outside Features",
            landing(
                '<Section title="x"><Feature title="y">z</Feature></Section>',
            ),
            /<Feature> belongs inside <Features>/,
        ],
        [
            "a Card outside Cards",
            button('<Card title="x" href="/docs/atoms/button" />'),
            /<Card> belongs inside <Cards>/,
        ],
        [
            "a Features column count outside 2–4",
            landing(
                '<Features columns={5}><Feature title="y">z</Feature></Features>',
            ),
            /<Features columns="5"> — one of 2, 3, 4/,
        ],
        [
            "numbered as a string",
            landing(
                '<Features numbered="yes"><Feature title="y">z</Feature></Features>',
            ),
            /<Features numbered> must be a boolean/,
        ],
        [
            "Pills that are not strings",
            landing("<Pills items={[1, 2]} />"),
            /<Pills items> must be strings/,
        ],
        [
            "a Hero background outside the enum",
            landing('<Hero title="x" background="dots" />'),
            /<Hero background="dots"> — one of none, grid/,
        ],
        [
            "a Hero action variant outside the enum",
            landing(
                '<Hero title="x" actions={[{ label: "a", href: "/", variant: "solid" }]} />',
            ),
            /variant "solid" — one of primary, secondary, ghost/,
        ],
        [
            "a Hero action icon outside the enum",
            landing(
                '<Hero title="x" actions={[{ label: "a", href: "/", icon: "plus" }]} />',
            ),
            /icon "plus" — one of arrow, external/,
        ],
        [
            "a Hero action with an unknown key",
            landing(
                '<Hero title="x" actions={[{ label: "a", href: "/", target: "_blank" }]} />',
            ),
            /action "a" has no "target"/,
        ],
        [
            "a Hero action label token other than {examples}",
            landing(
                '<Hero title="x" actions={[{ label: "{pages} pages", href: "/" }]} />',
            ),
            /the only token is \{examples\}/,
        ],
        [
            "a Hero action to a missing page",
            landing(
                '<Hero title="x" actions={[{ label: "a", href: "/docs/nope" }]} />',
            ),
            /<Hero> action \/docs\/nope — no page/,
        ],
        [
            "a label on an Example that is not a showcase",
            button('<Example id="button" label="x" />'),
            /<Example label> is only for variant="showcase"/,
        ],
        [
            "an Example variant outside the enum",
            button('<Example id="button" variant="hero" />'),
            /one of inline, bleed, card, showcase/,
        ],
        [
            "a repository that is not https",
            (i) => {
                i.project.repository = "git@github.com:fragiola/ui.git";
            },
            /repository "git@github.com:fragiola\/ui.git" is not an https:\/\/ URL/,
        ],
        [
            "defaultOpen on a section that does not fold",
            (i) => {
                const section = i.config.sections[0];
                if (section) section.collapsible = false;
            },
            /has defaultOpen but is not collapsible/,
        ],
        [
            "a computed prop",
            button('<Example id="button" height={100 + 20} />'),
            /BinaryExpression is not a static value/,
        ],
        [
            "import statements",
            button('import { X } from "y"'),
            /import\/export is not allowed/,
        ],
        [
            "a code block without a language",
            button("```\nx\n```"),
            /a code block needs a language/,
        ],
        [
            "a missing description",
            (i) => {
                i.pages.set(
                    "atoms/button",
                    `---\ntitle: "Button"\n---\n\n<Example id="button" />\n\n## Usage\n`,
                );
            },
            /frontmatter "description" is missing/,
        ],
        [
            "a landing without layout: landing",
            (i) => {
                i.pages.set(
                    "index",
                    `---\ntitle: "Fragiola UI — a landing"\ndescription: "${DESCRIPTION}"\n---\n\nHi.\n`,
                );
            },
            /the landing needs layout: "landing"/,
        ],
        [
            "a page missing from config.json",
            (i) => {
                withPage(i, "atoms/extra", "Hi.");
            },
            /atoms\/extra.mdx is not listed/,
        ],
        [
            "a config.json page with no file",
            (i) => {
                i.config.sections[0]?.pages.push({ label: "X", path: "x/y" });
            },
            /"x\/y" has no x\/y.mdx/,
        ],
        [
            "a page listed twice",
            (i) => {
                i.config.sections[0]?.pages.push({
                    label: "Again",
                    path: "atoms/button",
                });
            },
            /listed 2 times/,
        ],
        [
            "a bare registry dependency",
            (i) => {
                i.registry?.items.set("button", {
                    name: "button",
                    registryDependencies: ["cn"],
                });
            },
            /"cn" is not namespaced/,
        ],
        [
            "a dangling namespaced dependency",
            (i) => {
                i.registry?.items.set("button", {
                    name: "button",
                    registryDependencies: ["@fragiola/nope"],
                });
            },
            /"@fragiola\/nope" does not exist/,
        ],
        [
            "a registry without a namespace",
            (i) => {
                i.project.registry = undefined;
            },
            /r\/ is present but registry.namespace is not/,
        ],
        [
            "a manifest level missing from examples.json",
            (i) => {
                const entry = i.embeds.get("react")?.manifest?.examples[0];
                if (entry) entry.level = "advanced";
            },
            /level "advanced" is not in examples.json/,
        ],
        [
            "a manifest docs link that does not resolve",
            (i) => {
                const entry = i.embeds.get("react")?.manifest?.examples[0];
                if (entry) entry.docs = "/docs/atoms/button#nope";
            },
            /no heading "nope" on atoms\/button/,
        ],
        [
            "a manifest file that is not in files",
            (i) => {
                const entry = i.embeds.get("react")?.manifest?.examples[0];
                if (entry) entry.files = ["other.tsx"];
            },
            /file "other.tsx" is not in files/,
        ],
        [
            "a framework without an embed app",
            (i) => {
                i.embeds.delete("react");
            },
            /embed\/react\/index.html is missing/,
        ],
        [
            "no light theme",
            (i) => {
                i.examples.themes = [
                    { name: "dark", title: "Dark", scheme: "dark" },
                ];
            },
            /no light theme/,
        ],
    ];

    it.each(cases)("rejects %s", (_, mutate, expected) => {
        const input = fixture();
        mutate(input);
        const problems = validate(input);
        expect(
            problems.some((p) => expected.test(p)),
            problems.join("\n"),
        ).toBe(true);
    });
});

// ─── v1.2: search and sharing ───────────────────────────────────────────────
// www's messages, word for word, at the line www reports them.

/** 52 characters as written, 48 as read: code marks are not characters. */
const CODE_48 = `\`one\` and \`two\` ${"x".repeat(36)}`;

describe("validate (v1.6)", () => {
    it("accepts a Create page declared with its file", () => {
        expect(validate(fixture())).toEqual([]);
    });

    it("rejects a Create page whose file is missing", () => {
        const input = fixture();
        input.embeds.get("react")?.html.delete("create.html");
        expect(validate(input)).toContainEqual(
            expect.stringContaining("embed/react/create.html is missing"),
        );
    });

    it("rejects a Create page in a framework the project does not have", () => {
        const input = fixture();
        input.project = {
            ...input.project,
            create: {
                title: "Create",
                description: input.project.create?.description ?? "",
                framework: "svelte",
            },
        };
        expect(validate(input)).toContainEqual(
            expect.stringContaining(
                'create.framework "svelte" is not in frameworks',
            ),
        );
    });

    it("rejects a Create page with a short description", () => {
        const input = fixture();
        input.project = {
            ...input.project,
            create: {
                title: "Create",
                description: "Too short.",
                framework: "react",
            },
        };
        expect(validate(input)).toContainEqual(
            expect.stringContaining("create.description"),
        );
    });

    it("rejects a /create link when no Create page is declared", () => {
        const input = fixture();
        const { create: _, ...project } = input.project;
        input.project = project;
        input.pages.set(
            "atoms/button",
            `${input.pages.get("atoms/button") ?? ""}\nTry it in [Create](/create).\n`,
        );
        expect(validate(input)).toContainEqual(
            expect.stringContaining("declares no Create page"),
        );
    });
});

describe("validate (v1.7)", () => {
    const linking = (href: string) => (i: ExportInput) => {
        i.pages.set(
            "atoms/button",
            `${i.pages.get("atoms/button") ?? ""}\nAsk [your agent](${href}).\n`,
        );
    };

    it.each(["/ai", "/ai#set-it-up-in-your-client"])(
        "accepts the reserved AI agents link %s",
        (href) => {
            const input = fixture();
            linking(href)(input);
            expect(validate(input)).toEqual([]);
        },
    );

    it.each(["/ai/docs/mcp", "/ai/x"])(
        "rejects %s, a link below /ai",
        (href) => {
            const input = fixture();
            linking(href)(input);
            expect(validate(input)).toContainEqual(
                expect.stringContaining("linked as /ai"),
            );
        },
    );

    it("accepts /ai as a Hero action", () => {
        const input = fixture();
        input.pages.set(
            "index",
            `---\ntitle: "Fragiola UI — React components"\ndescription: "${DESCRIPTION}"\nlayout: "landing"\n---\n\n<Hero title="Fragiola UI" actions={[{ label: "Use with your AI agent", href: "/ai", variant: "secondary" }]} />\n`,
        );
        expect(validate(input)).toEqual([]);
    });
});

// ─── v1.9: the Blocks page ──────────────────────────────────────────────────
// The fixture with a Blocks page: one category, one block (login-01), its
// item in r/, featured.

function withBlocks(input: ExportInput = fixture()): ExportInput {
    input.project = {
        ...input.project,
        blocks: {
            title: "Blocks",
            description: DESCRIPTION,
            categories: [
                { id: "login", title: "Login", description: DESCRIPTION },
            ],
            featured: ["login-01"],
        },
    };
    input.examples.levels.push({ id: "blocks", title: "Blocks" });
    const manifest = input.embeds.get("react")?.manifest;
    if (!manifest || !input.registry) throw new Error("fixture");
    manifest.files["login-01.tsx"] = { lang: "tsx", content: "" };
    manifest.examples.push({
        id: "login-01",
        title: "Login 01",
        description: "A sign-in card.",
        level: "blocks",
        order: 1,
        features: [],
        layout: "fill",
        height: 720,
        files: ["login-01.tsx"],
        registry: ["login-01"],
        block: { category: "login", item: "login-01" },
    });
    input.registry.index.push({ name: "login-01" });
    input.registry.items.set("login-01", { name: "login-01" });
    return input;
}

/** The fixture's block example, to break. */
function loginBlock(input: ExportInput) {
    const entry = input.embeds
        .get("react")
        ?.manifest?.examples.find((e) => e.id === "login-01");
    if (!entry) throw new Error("fixture");
    return entry;
}

/** The fixture's `blocks`, to break. */
function declared(input: ExportInput) {
    const blocks = input.project.blocks;
    if (!blocks) throw new Error("fixture");
    return blocks;
}

const linkingFrom = (href: string) => (i: ExportInput) => {
    i.pages.set(
        "atoms/button",
        `${i.pages.get("atoms/button") ?? ""}\nSee [the block](${href}).\n`,
    );
};

describe("validate (v1.9)", () => {
    it("accepts a Blocks page with its block", () => {
        expect(validate(withBlocks())).toEqual([]);
    });

    it.each([
        "/blocks",
        "/blocks/",
        "/blocks#login-01",
        "/blocks/login",
        "/blocks/login#login-01",
    ])("accepts the link %s", (href) => {
        const input = withBlocks();
        linkingFrom(href)(input);
        expect(validate(input)).toEqual([]);
    });

    it("accepts a docs page that embeds a block, and one that does not", () => {
        const input = withBlocks();
        linkingFrom("/docs/atoms/button")(input);
        expect(validate(input)).toEqual([]);
        input.pages.set(
            "atoms/button",
            `${input.pages.get("atoms/button") ?? ""}\n<Example id="login-01" />\n`,
        );
        expect(validate(input)).toEqual([]);
    });

    const cases: Array<[string, (i: ExportInput) => void, string]> = [
        [
            "an unknown category",
            (i) => {
                loginBlock(i).block = { category: "signin", item: "login-01" };
            },
            'embed/react/manifest.json: "login-01": block category "signin" is not in project.json blocks.categories (§2)',
        ],
        [
            "a featured id that is not a block",
            (i) => {
                declared(i).featured = ["login-01", "button"];
            },
            'blocks: featured "button" is not a block example (§2)',
        ],
        [
            "a featured id listed twice",
            (i) => {
                declared(i).featured = ["login-01", "login-01"];
            },
            'blocks: featured: "login-01" is listed twice (§2)',
        ],
        [
            "no featured block",
            (i) => {
                declared(i).featured = [];
            },
            "blocks: featured must list at least one block example id (§2)",
        ],
        [
            "a missing item",
            (i) => {
                i.registry?.items.delete("login-01");
                if (i.registry) {
                    i.registry.index = i.registry.index.filter(
                        (item) => item.name !== "login-01",
                    );
                }
                loginBlock(i).registry = [];
            },
            'embed/react/manifest.json: "login-01": block item "login-01" is not in r/: the install command names it (§5.3, §7)',
        ],
        [
            "a namespaced item",
            (i) => {
                loginBlock(i).block = {
                    category: "login",
                    item: "@fragiola/login-01",
                };
            },
            'embed/react/manifest.json: "login-01": block item "@fragiola/login-01" is written without the namespace (§5.3)',
        ],
        [
            "a block that is not { category, item }",
            (i) => {
                loginBlock(i).block = {
                    category: "login",
                    item: "login-01",
                    order: 1,
                } as never;
            },
            'embed/react/manifest.json: "login-01": block {"category":"login","item":"login-01","order":1} is not { "category", "item" } (§5.3)',
        ],
        [
            "a block with no declaration",
            (i) => {
                const { blocks: _, ...project } = i.project;
                i.project = project;
            },
            'embed/react/manifest.json: "login-01" is a block, but project.json declares no blocks: a block example needs the Blocks page (§2)',
        ],
        [
            "a declaration with no block",
            (i) => {
                const { block: _, ...entry } = loginBlock(i);
                const manifest = i.embeds.get("react")?.manifest;
                if (manifest) {
                    manifest.examples = manifest.examples.map((e) =>
                        e.id === "login-01" ? entry : e,
                    );
                }
            },
            "blocks: no manifest example is a block: the Blocks page needs at least one (an example's block, §2, §5.3)",
        ],
        [
            "a category with no block",
            (i) => {
                declared(i).categories.push({
                    id: "dashboard",
                    title: "Dashboard",
                    description: DESCRIPTION,
                });
            },
            'blocks: category "dashboard" has no block: every category has at least one (§2)',
        ],
        [
            "no category",
            (i) => {
                declared(i).categories = [];
            },
            "blocks: categories must list at least one category (§2)",
        ],
        [
            "a category listed twice",
            (i) => {
                declared(i).categories.push({
                    id: "login",
                    title: "Login",
                    description: DESCRIPTION,
                });
            },
            'blocks: category "login" is listed twice (§2)',
        ],
        [
            'a category named "featured"',
            (i) => {
                declared(i).categories.push({
                    id: "featured",
                    title: "Featured",
                    description: DESCRIPTION,
                });
            },
            'blocks: category "featured" is not an id: lowercase letters, digits and dashes, and not "featured" (§2)',
        ],
        [
            "a category id that is not kebab-case",
            (i) => {
                declared(i).categories.push({
                    id: "Sign_in",
                    title: "Sign in",
                    description: DESCRIPTION,
                });
            },
            'blocks: category "Sign_in" is not an id: lowercase letters, digits and dashes, and not "featured" (§2)',
        ],
        [
            "a category with a field of its own",
            (i) => {
                declared(i).categories.push({
                    id: "data",
                    title: "Data",
                    description: DESCRIPTION,
                    icon: "table",
                } as never);
            },
            'blocks: category "data": "icon" is not a field: id, title and description (§2)',
        ],
        [
            "a category with a short description",
            (i) => {
                const [category] = declared(i).categories;
                if (category) category.description = "Too short.";
            },
            'blocks: category "login": description is 10 characters: 50–160 (§2)',
        ],
        [
            "a title over 60 characters",
            (i) => {
                declared(i).title = "x".repeat(61);
            },
            "blocks: title is 61 characters: at most 60 (§2)",
        ],
        [
            "a short description",
            (i) => {
                declared(i).description = "Too short.";
            },
            "blocks: description is 10 characters: 50–160 (§2)",
        ],
        [
            "a field of its own",
            (i) => {
                (declared(i) as Record<string, unknown>).icon = "blocks";
            },
            'blocks: "icon" is not a field: title, description, categories and featured (§2)',
        ],
        [
            "a block in one framework but not in another",
            (i) => {
                i.project = { ...i.project, frameworks: ["react", "vue"] };
                const react = i.embeds.get("react");
                if (!react?.manifest) throw new Error("fixture");
                const { block: _, ...entry } = loginBlock(i);
                i.embeds.set("vue", {
                    html: new Map([["index.html", EMBED_HTML]]),
                    manifest: {
                        files: react.manifest.files,
                        examples: [
                            ...react.manifest.examples.filter(
                                (e) => e.id !== "login-01",
                            ),
                            entry,
                        ],
                    },
                });
            },
            `embed/vue/manifest.json: "login-01": a block in the project's other frameworks, but not here: a block is the same in every framework (§5.3)`,
        ],
        [
            "another block in another framework",
            (i) => {
                i.project = { ...i.project, frameworks: ["react", "vue"] };
                const react = i.embeds.get("react");
                if (!react?.manifest) throw new Error("fixture");
                i.embeds.set("vue", {
                    html: new Map([["index.html", EMBED_HTML]]),
                    manifest: {
                        files: react.manifest.files,
                        examples: react.manifest.examples.map((e) =>
                            e.id === "login-01"
                                ? {
                                      ...e,
                                      block: {
                                          category: "login",
                                          item: "button",
                                      },
                                  }
                                : e,
                        ),
                    },
                });
            },
            `embed/vue/manifest.json: "login-01" declares another block than in the project's other frameworks: a block is the same in every framework (§5.3)`,
        ],
        [
            "a link to a block in the gallery",
            linkingFrom("/examples/login-01"),
            '/examples/login-01 — "login-01" is a block, on the Blocks page and not in the gallery: link /blocks/login#login-01 (§2, v1.9)',
        ],
        [
            "a link to an undeclared category",
            linkingFrom("/blocks/dashboard"),
            '/blocks/dashboard: no block category "dashboard" in project.json blocks.categories (§2)',
        ],
        [
            "an anchor that is not a block of that page",
            linkingFrom("/blocks/login#button"),
            '/blocks/login#button: no block "button" on that page',
        ],
        [
            "an anchor that is not featured",
            (i) => {
                const [category] = declared(i).categories;
                if (category) {
                    declared(i).categories.push({
                        ...category,
                        id: "signup",
                    });
                }
                const manifest = i.embeds.get("react")?.manifest;
                if (!manifest || !i.registry) throw new Error("fixture");
                manifest.files["signup-01.tsx"] = { lang: "tsx", content: "" };
                manifest.examples.push({
                    ...loginBlock(i),
                    id: "signup-01",
                    files: ["signup-01.tsx"],
                    registry: [],
                    block: { category: "signup", item: "login-01" },
                });
                linkingFrom("/blocks#signup-01")(i);
            },
            '/blocks#signup-01: no block "signup-01" on that page',
        ],
        [
            "a link below a category",
            linkingFrom("/blocks/login/x"),
            "not a page, an anchor or an example (§3.3)",
        ],
    ];

    it.each(cases)("rejects %s", (_, breakIt, expected) => {
        const input = withBlocks();
        breakIt(input);
        expect(validate(input)).toContainEqual(
            expect.stringContaining(expected),
        );
    });

    it("rejects a /blocks link when no Blocks page is declared", () => {
        const input = fixture();
        linkingFrom("/blocks")(input);
        expect(validate(input)).toContainEqual(
            expect.stringContaining(
                "/blocks: the project declares no Blocks page (project.json blocks, §2, v1.9)",
            ),
        );
    });

    it("counts the gallery without the blocks: /examples and {examples} need a gallery example", () => {
        const input = withBlocks();
        const manifest = input.embeds.get("react")?.manifest;
        if (!manifest) throw new Error("fixture");
        manifest.examples = manifest.examples.filter(
            (e) => e.id === "login-01",
        );
        delete manifest.files["button.tsx"];
        input.pages.set(
            "atoms/button",
            `---\ntitle: "Button"\ndescription: "${DESCRIPTION}"\n---\n\nThe [gallery](/examples).\n`,
        );
        landing(
            '<Hero title="UI" actions={[{ label: "Browse {examples} examples", href: "/blocks" }]} />',
        )(input);
        expect(validate(input)).toEqual([
            'docs/index.mdx:7: <Hero> action "Browse {examples} examples" counts examples, and there are none',
            "docs/atoms/button.mdx:6: /examples — there are no examples",
        ]);
    });

    it("is what site:export declares: ten categories, five featured", () => {
        expect(PROJECT.blocks).toEqual(BLOCKS);
        expect(PROJECT.blocks?.categories).toHaveLength(10);
        expect(PROJECT.blocks?.featured).toHaveLength(5);
    });
});

describe("validate (v1.2)", () => {
    // withPage(): the frontmatter is lines 1–4, the body starts on line 6.
    const page =
        (frontmatter: string, body = "Text.") =>
        (i: ExportInput) => {
            i.pages.set(
                "atoms/button",
                `---\n${frontmatter}\n---\n\n${body}\n`,
            );
        };
    const landingWith =
        (title: string, body = '<Hero title="Fragiola UI" />') =>
        (i: ExportInput) => {
            i.pages.set(
                "index",
                `---\ntitle: "${title}"\ndescription: "${DESCRIPTION}"\nlayout: "landing"\n---\n\n${body}\n`,
            );
        };
    const keywords = (list: unknown) => (i: ExportInput) => {
        i.project.keywords = list as string[];
    };
    const html = (files: Record<string, string>) => (i: ExportInput) => {
        const embed = i.embeds.get("react");
        if (embed) {
            embed.html = new Map([
                ["create.html", embed.html.get("create.html") ?? ""],
                ...Object.entries(files),
            ]);
        }
    };
    // JSON.stringify(PROJECT, null, 4): "description" is line 5, "keywords"
    // comes last.
    const keywordsLine = (i: ExportInput) =>
        JSON.stringify(i.project, null, 4)
            .split("\n")
            .findIndex((line) => line.includes('"keywords":')) + 1;

    const cases: Array<
        [
            string,
            (i: ExportInput) => void,
            string | ((i: ExportInput) => string),
        ]
    > = [
        [
            "a project description under 50 characters",
            (i) => {
                i.project.description = "Too short.";
            },
            "project.json:5: description is 10 characters: 50–160 (§2)",
        ],
        [
            "a project description over 160 characters",
            (i) => {
                i.project.description = "x".repeat(161);
            },
            "project.json:5: description is 161 characters: 50–160 (§2)",
        ],
        [
            "no keywords in the list",
            keywords([]),
            (i) =>
                `project.json:${keywordsLine(i)}: keywords must list 1–8 topics (§2)`,
        ],
        [
            "more than 8 keywords",
            keywords(["a", "b", "c", "d", "e", "f", "g", "h", "i"]),
            (i) =>
                `project.json:${keywordsLine(i)}: keywords must list 1–8 topics (§2)`,
        ],
        [
            "keywords that are not a list",
            keywords("react"),
            (i) =>
                `project.json:${keywordsLine(i)}: keywords must list 1–8 topics (§2)`,
        ],
        [
            "a keyword with surrounding spaces",
            keywords([" react"]),
            (i) =>
                `project.json:${keywordsLine(i)}: keywords: " react" is not a topic: a non-empty string, no surrounding spaces (§2)`,
        ],
        [
            "a keyword that is not a string",
            keywords([42]),
            (i) =>
                `project.json:${keywordsLine(i)}: keywords: 42 is not a topic: a non-empty string, no surrounding spaces (§2)`,
        ],
        [
            "an empty keyword",
            keywords([""]),
            (i) =>
                `project.json:${keywordsLine(i)}: keywords: "" is not a topic: a non-empty string, no surrounding spaces (§2)`,
        ],
        [
            "a keyword that is not lowercase",
            keywords(["Base UI"]),
            (i) =>
                `project.json:${keywordsLine(i)}: keywords: "Base UI" is not lowercase (§2)`,
        ],
        [
            "a keyword over 40 characters",
            keywords(["a".repeat(41)]),
            (i) =>
                `project.json:${keywordsLine(i)}: keywords: "${"a".repeat(41)}" is 41 characters: at most 40 (§2)`,
        ],
        [
            "a keyword listed twice",
            keywords(["react", "react"]),
            (i) =>
                `project.json:${keywordsLine(i)}: keywords: "react" is listed twice (§2)`,
        ],
        [
            "a title over 60 characters",
            page(`title: "${"T".repeat(61)}"\ndescription: "${DESCRIPTION}"`),
            "docs/atoms/button.mdx:2: frontmatter: title is 61 characters: at most 60 (§3.2)",
        ],
        [
            "a description under 50 characters",
            page(`title: "Button"\ndescription: "A button."`),
            "docs/atoms/button.mdx:3: frontmatter: description is 9 characters: 50–160 (§3.2)",
        ],
        [
            "a description over 160 characters, at its own line",
            page(
                `description: "${"d".repeat(161)}"\nlayout_hint: 1\ntitle: "Button"`,
            ),
            "docs/atoms/button.mdx:2: frontmatter: description is 161 characters: 50–160 (§3.2)",
        ],
        [
            "a landing title without the project's title",
            landingWith("Components on Base UI"),
            `docs/index.mdx:2: frontmatter: the landing's title "Components on Base UI" is its <title>: it contains the project's title "Fragiola UI" (§3.2)`,
        ],
        [
            "a landing title that is only the project's title",
            landingWith("Fragiola UI"),
            `docs/index.mdx:2: frontmatter: the landing's title is its <title>: say what Fragiola UI is, not only its name ("Fragiola UI — …") (§3.2)`,
        ],
        [
            "a landing with no <Hero>",
            landingWith("Fragiola UI — a landing", "Just prose."),
            "docs/index.mdx:1: the landing has no <Hero>: its title is the landing's h1 (§3.4)",
        ],
        [
            "a second <Hero>",
            landingWith(
                "Fragiola UI — a landing",
                '<Hero title="One" />\n\n<Hero title="Two" />',
            ),
            "docs/index.mdx:9: a second <Hero>: the landing has exactly one, its only h1 (§3.4)",
        ],
        [
            "a Markdown # on a page",
            button("# Button"),
            "docs/atoms/button.mdx:6: a Markdown # heading: the page's h1 is its frontmatter title (§3.4)",
        ],
        [
            "a Markdown # on the landing",
            landingWith(
                "Fragiola UI — a landing",
                '<Hero title="Fragiola UI" />\n\n# Again',
            ),
            "docs/index.mdx:9: a Markdown # heading: the page's h1 is its <Hero>'s title (§3.4)",
        ],
        [
            "a ### right under the title",
            button("### Usage"),
            "docs/atoms/button.mdx:6: a ### heading after an h1: headings do not skip a level (§3.4)",
        ],
        [
            "a #### after a ##",
            button("## Usage\n\n#### Detail"),
            "docs/atoms/button.mdx:8: a #### heading after an h2: headings do not skip a level (§3.4)",
        ],
        [
            "a #### inside a <Section> (an h2)",
            landingWith(
                "Fragiola UI — a landing",
                '<Hero title="Fragiola UI" />\n\n<Section title="Why">\n\n#### Deep\n\n</Section>',
            ),
            "docs/index.mdx:11: a #### heading after an h2: headings do not skip a level (§3.4)",
        ],
        [
            "a #### after a <Feature> outside a <Section> (an h2)",
            landingWith(
                "Fragiola UI — a landing",
                '<Hero title="Fragiola UI" />\n\n<Features>\n    <Feature title="One">Body.</Feature>\n</Features>\n\n#### Deep',
            ),
            "docs/index.mdx:13: a #### heading after an h2: headings do not skip a level (§3.4)",
        ],
        [
            "an image without alt text",
            button("![](https://fragiola.com/x.png)"),
            "docs/atoms/button.mdx:6: an image needs alt text: ![what it shows](…) (§3.4)",
        ],
        [
            "a reference image with blank alt text",
            button("![ ][shot]\n\n[shot]: https://fragiola.com/x.png"),
            "docs/atoms/button.mdx:6: an image needs alt text: ![what it shows](…) (§3.4)",
        ],
        [
            "an embed index.html without noindex",
            html({
                "index.html":
                    '<!doctype html>\n<html>\n    <head>\n        <meta name="robots" content="index" />\n    </head>\n</html>\n',
            }),
            'embed/react/index.html:3: needs <meta name="robots" content="noindex">: an example is not a page for search engines (§5.1)',
        ],
        [
            "a description of 52 characters, 48 once its code marks are dropped",
            page(`title: "Button"\ndescription: "${CODE_48}"`),
            "docs/atoms/button.mdx:3: frontmatter: description is 48 characters: 50–160 (§3.2)",
        ],
        [
            "a project description of 48 characters once its code marks are dropped",
            (i) => {
                i.project.description = CODE_48;
            },
            "project.json:5: description is 48 characters: 50–160 (§2)",
        ],
        [
            "a <Card> right under the page's title (an h1)",
            button(
                '<Cards>\n    <Card title="Usage" href="/docs/atoms/button" />\n</Cards>',
            ),
            "docs/atoms/button.mdx:7: a <Card> (an h3) after an h1: headings do not skip a level (§3.4)",
        ],
        [
            "a <Card> first thing after the <Hero>",
            landingWith(
                "Fragiola UI — a landing",
                '<Hero title="Fragiola UI" />\n\n<Cards>\n    <Card title="Docs" href="/docs/atoms/button" />\n</Cards>',
            ),
            "docs/index.mdx:10: a <Card> (an h3) after an h1: headings do not skip a level (§3.4)",
        ],
        [
            "a ##### after a <Card> (an h3)",
            button(
                '## Usage\n\n<Cards>\n    <Card title="Usage" href="/docs/atoms/button" />\n</Cards>\n\n##### Deep',
            ),
            "docs/atoms/button.mdx:12: a ##### heading after an h3: headings do not skip a level (§3.4)",
        ],
        [
            "a robots meta that is inside an HTML comment",
            html({
                "index.html":
                    '<!doctype html>\n<html>\n    <head>\n        <!-- <meta name="robots" content="noindex" /> -->\n    </head>\n</html>\n',
            }),
            'embed/react/index.html:3: needs <meta name="robots" content="noindex">: an example is not a page for search engines (§5.1)',
        ],
        [
            "any other embed HTML file without noindex",
            html({
                "index.html": EMBED_HTML,
                "popout/window.html": "<p>no head</p>\n",
            }),
            'embed/react/popout/window.html: needs <meta name="robots" content="noindex">: an example is not a page for search engines (§5.1)',
        ],
    ];

    it.each(cases)("rejects %s", (_, mutate, expected) => {
        const input = fixture();
        mutate(input);
        const problems = validate(input);
        const message =
            typeof expected === "string" ? expected : expected(input);
        expect(problems, problems.join("\n")).toContain(message);
    });

    const accepted: Array<[string, (i: ExportInput) => void]> = [
        [
            "lengths counted in code points, not UTF-16 units",
            (i) => {
                // 100 code points, 200 UTF-16 units
                i.project.description = "🍓".repeat(100);
                withPage(i, "atoms/button", "## Usage");
                const button = i.pages.get("atoms/button") ?? "";
                i.pages.set(
                    "atoms/button",
                    button.replace('title: "T"', `title: "${"é".repeat(60)}"`),
                );
            },
        ],
        [
            "keywords that are 1–8 unique lowercase topics",
            keywords(["react components", "design system", "base ui"]),
        ],
        [
            "a heading one level below a <Section> and a <Feature>",
            landingWith(
                "Fragiola UI — a landing",
                '<Hero title="Fragiola UI" />\n\n<Section title="Why">\n\n### Reason\n\n<Features>\n    <Feature title="One">\n\n#### Detail\n\n    </Feature>\n</Features>\n\n</Section>\n\n## After',
            ),
        ],
        [
            "a heading that climbs back up any number of levels",
            button("## Usage\n\n### Detail\n\n#### More\n\n## Next"),
        ],
        [
            "a description of 50 characters once its code marks are dropped",
            page(
                `title: "Button"\ndescription: "\`on\` ${"x".repeat(47)}"`,
                "## Usage",
            ),
        ],
        [
            "a #### after a <Card> (an h3)",
            button(
                '## Usage\n\n<Cards>\n    <Card title="Usage" href="/docs/atoms/button" />\n</Cards>\n\n#### Detail',
            ),
        ],
        [
            "an unquoted noindex",
            html({
                "index.html":
                    "<html><head><meta name=robots content=noindex></head></html>",
            }),
        ],
        [
            "a comment just above the robots meta",
            html({
                "index.html":
                    '<html>\n<head>\n<!-- not a page -->\n<meta name="robots" content="noindex" />\n</head>\n</html>\n',
            }),
        ],
        [
            "noindex in any attribute order and quoting",
            html({
                "index.html":
                    "<html><head><meta content='nofollow, noindex' name=robots></head></html>",
            }),
        ],
    ];

    it.each(accepted)("accepts %s", (_, mutate) => {
        const input = fixture();
        mutate(input);
        expect(validate(input)).toEqual([]);
    });
});

// ─── From disk ──────────────────────────────────────────────────────────────
// validateExport reads every HTML file under embed/<fw>/, however deep.

/** Writes the fixture as site:export lays it out on disk (§2). */
async function writeExport(dir: string, input: ExportInput) {
    const write = async (file: string, text: string) => {
        await mkdir(path.dirname(path.join(dir, file)), { recursive: true });
        await writeFile(path.join(dir, file), text);
    };
    const json = (value: unknown) => `${JSON.stringify(value, null, 4)}\n`;
    await write("project.json", json(input.project));
    await write("docs/config.json", json(input.config));
    for (const [page, source] of input.pages) {
        await write(`docs/${page}.mdx`, source);
    }
    await write("examples.json", json(input.examples));
    for (const [framework, embed] of input.embeds) {
        for (const [file, html] of embed.html) {
            await write(`embed/${framework}/${file}`, html);
        }
        await write(`embed/${framework}/manifest.json`, json(embed.manifest));
    }
    if (input.registry) {
        await write("r/index.json", json({ items: input.registry.index }));
        for (const [name, item] of input.registry.items) {
            await write(`r/${name}.json`, json(item));
        }
    }
}

describe("validateExport", () => {
    it("checks noindex in nested embed HTML files", async () => {
        const dir = await mkdtemp(path.join(tmpdir(), "ui-site-export-"));
        try {
            const input = fixture();
            await writeExport(dir, input);
            expect(await validateExport(dir)).toEqual([]);

            const popout = path.join(dir, "embed/react/popout/window.html");
            await mkdir(path.dirname(popout), { recursive: true });
            await writeFile(
                popout,
                "<!doctype html>\n<html>\n    <head>\n        <title>Popout</title>\n    </head>\n</html>\n",
            );
            expect(await validateExport(dir)).toEqual([
                'embed/react/popout/window.html:3: needs <meta name="robots" content="noindex">: an example is not a page for search engines (§5.1)',
            ]);

            await writeFile(
                popout,
                '<!doctype html>\n<html>\n    <head>\n        <meta name="robots" content="noindex" />\n    </head>\n</html>\n',
            );
            expect(await validateExport(dir)).toEqual([]);
        } finally {
            await rm(dir, { recursive: true, force: true });
        }
    });
});

describe("validateBases (v1.8, §2, §5.6, §7)", () => {
    async function exportWithBases() {
        const dir = await mkdtemp(path.join(tmpdir(), "ui-bases-"));
        const write = async (file: string, content: string) => {
            await mkdir(path.dirname(path.join(dir, file)), {
                recursive: true,
            });
            await writeFile(path.join(dir, file), content);
        };
        await write("project.json", JSON.stringify(PROJECT));
        const items = JSON.stringify({
            items: [{ name: "cn" }, { name: "dialog" }],
        });
        const examples = JSON.stringify({ examples: [{ id: "dialog" }] });
        await write("r/index.json", items);
        await write("r/base/index.json", items);
        await write("embed/react/manifest.json", examples);
        await write("embed/react/base/manifest.json", examples);
        await write(
            "embed/react/base/index.html",
            '<script type="module" src="/ui/embed/react/base/assets/index.js"></script>',
        );
        return { dir, write };
    }

    it("declares every base of the registry, the default first", () => {
        expect(PROJECT.bases?.[0]).toMatchObject({ default: true });
        expect(PROJECT.bases?.filter((base) => base.default)).toHaveLength(1);
    });

    it("passes a base with the same items and examples, built for its path", async () => {
        const { dir } = await exportWithBases();
        expect(await validateBases(dir)).toEqual([]);
    });

    it("fails on other items, other examples, a missing app or another path", async () => {
        const { dir, write } = await exportWithBases();
        await write(
            "r/base/index.json",
            JSON.stringify({ items: [{ name: "cn" }] }),
        );
        await write(
            "embed/react/base/manifest.json",
            JSON.stringify({ examples: [] }),
        );
        await write(
            "embed/react/base/index.html",
            '<script type="module" src="/ui/embed/react/assets/index.js"></script>',
        );
        expect(await validateBases(dir)).toEqual([
            'r/base/index.json: the base "base" has other items than r/index.json (§7)',
            'embed/react/base/manifest.json: the base "base" has other examples than embed/react/ (§5.6)',
            'embed/react/base/index.html: "/ui/embed/react/assets/index.js" is outside the base\'s app: build it for embed/react/base/ (§5.6)',
        ]);
        await rm(path.join(dir, "embed/react/base/index.html"));
        expect(await validateBases(dir)).toContain(
            "embed/react/base/index.html: is missing (§5.6)",
        );
    });

    // v1.9 (§5.6): every base declares the same blocks, their items in its r/
    it("fails on another block on a base, and a block item missing from a base's registry", async () => {
        const { dir, write } = await exportWithBases();
        const manifest = (block: object | undefined) =>
            JSON.stringify({
                examples: [{ id: "dialog" }, { id: "login-01", block }],
            });
        const items = (names: string[]) =>
            JSON.stringify({ items: names.map((name) => ({ name })) });
        await write("r/index.json", items(["cn", "dialog", "login-01"]));
        await write("r/base/index.json", items(["cn", "dialog", "login-01"]));
        const block = { category: "login", item: "login-01" };
        await write("embed/react/manifest.json", manifest(block));
        await write("embed/react/base/manifest.json", manifest(block));
        expect(await validateBases(dir)).toEqual([]);

        await write(
            "embed/react/base/manifest.json",
            manifest({ category: "signin", item: "login-01" }),
        );
        expect(await validateBases(dir)).toEqual([
            'embed/react/base/manifest.json: example "login-01": the base "base" declares another block than the default base\'s ({"category":"signin","item":"login-01"}, not {"category":"login","item":"login-01"}): every base declares the same blocks (§5.6)',
        ]);
        await write("embed/react/base/manifest.json", manifest(undefined));
        expect(await validateBases(dir)).toEqual([
            'embed/react/base/manifest.json: example "login-01": the base "base" declares another block than the default base\'s (null, not {"category":"login","item":"login-01"}): every base declares the same blocks (§5.6)',
        ]);

        await write("embed/react/base/manifest.json", manifest(block));
        await write("r/base/index.json", items(["cn", "dialog"]));
        expect(await validateBases(dir)).toContain(
            'r/base/index.json: example "login-01": block item "login-01" is not in r/base/: the install command names it (§5.3, §7)',
        );
    });
});

describe("validate (v1.10, §2, §7)", () => {
    it("declares the three frameworks, their commands and React's bases", () => {
        expect(PROJECT.frameworks).toEqual(["react", "vue", "angular"]);
        expect(PROJECT.defaultFramework).toBe("react");
        expect(PROJECT.adapters).toEqual(["react", "vue", "angular"]);
        expect(PROJECT.registry).toEqual({
            namespace: "@fragiola",
            frameworks: {
                react: { command: "npx shadcn@latest add {namespace}/{name}" },
                vue: {
                    command: "npx shadcn-vue@latest add {namespace}/{name}",
                },
                angular: { command: "npx fragiola@latest add {name}" },
            },
        });
        expect(PROJECT.bases?.map((base) => base.framework)).toEqual([
            "react",
            "react",
        ]);
        expect(PROJECT.create?.framework).toBe("react");
    });

    const cases: Array<[string, (i: ExportInput) => void, string]> = [
        [
            "a registry framework that is not a framework",
            (i) => {
                i.project.registry = {
                    namespace: "@fragiola",
                    frameworks: {
                        react: {
                            command: "npx shadcn@latest add {namespace}/{name}",
                        },
                        svelte: { command: "npx x add {name}" },
                    },
                };
            },
            'registry.frameworks: "svelte" is not in frameworks',
        ],
        [
            "a registry framework named like a base",
            (i) => {
                i.project.frameworks = [...i.project.frameworks, "base"];
                i.project.adapters = undefined;
                i.project.registry = {
                    namespace: "@fragiola",
                    frameworks: {
                        react: {
                            command: "npx shadcn@latest add {namespace}/{name}",
                        },
                        base: { command: "npx x add {name}" },
                    },
                };
                i.embeds.set("base", {
                    html: new Map([["index.html", EMBED_HTML]]),
                    manifest: i.embeds.get("react")?.manifest ?? null,
                });
            },
            'registry.frameworks: "base" is also a base\'s name',
        ],
        [
            "a command without {name}",
            (i) => {
                i.project.registry = {
                    namespace: "@fragiola",
                    frameworks: { react: { command: "npx shadcn@latest add" } },
                };
            },
            "names {name} 0 times, not once",
        ],
        [
            "a command that is not npx",
            (i) => {
                i.project.registry = {
                    namespace: "@fragiola",
                    frameworks: { react: { command: "pnpm dlx x add {name}" } },
                };
            },
            "is not an npx command",
        ],
        [
            "an unknown placeholder",
            (i) => {
                i.project.registry = {
                    namespace: "@fragiola",
                    frameworks: {
                        react: { command: "npx x add {base}/{name}" },
                    },
                };
            },
            "has {base}: only {name} and {namespace} are replaced",
        ],
        [
            "an entry with more than a command",
            (i) => {
                i.project.registry = {
                    namespace: "@fragiola",
                    frameworks: {
                        react: {
                            command: "npx x add {name}",
                            url: "x",
                        } as unknown as { command: string },
                    },
                };
            },
            'not { "command" }',
        ],
        [
            "bases in another framework than the registry's first",
            (i) => {
                i.project.bases = i.project.bases?.map((base) => ({
                    ...base,
                    framework: "vue",
                }));
            },
            'framework "vue" is not the registry\'s first framework, "react"',
        ],
        [
            "adapters without a framework",
            (i) => {
                i.project.adapters = ["react", "vue"];
            },
            'adapters: the framework "angular" is missing',
        ],
        [
            "an adapter listed twice",
            (i) => {
                i.project.adapters = ["react", "vue", "angular", "vue"];
            },
            'adapters: "vue" is listed twice',
        ],
    ];

    it.each(cases)("rejects %s", (_name, mutate, message) => {
        const input = fixture();
        input.project = structuredClone(input.project);
        mutate(input);
        expect(validate(input)).toContainEqual(
            expect.stringContaining(message),
        );
    });
});

describe("validateFrameworks (v1.10, §2, §5.3, §7)", () => {
    async function exportWithFrameworks() {
        const dir = await mkdtemp(path.join(tmpdir(), "ui-frameworks-"));
        const write = async (file: string, value: unknown) => {
            await mkdir(path.dirname(path.join(dir, file)), {
                recursive: true,
            });
            await writeFile(path.join(dir, file), JSON.stringify(value));
        };
        await write("project.json", PROJECT);
        const items = (names: string[]) => ({
            items: names.map((name) => ({ name })),
        });
        const examples = {
            examples: [
                { id: "dialog" },
                {
                    id: "login-01",
                    block: { category: "login", item: "login-01" },
                },
            ],
        };
        for (const root of ["r", "r/vue", "r/angular"]) {
            await write(`${root}/index.json`, items(["dialog", "login-01"]));
            for (const name of ["dialog", "login-01"]) {
                await write(`${root}/${name}.json`, { name });
            }
        }
        for (const framework of ["react", "vue", "angular"]) {
            await write(`embed/${framework}/manifest.json`, examples);
        }
        return { dir, write, items };
    }

    it("passes every framework with r/'s items and the same examples", async () => {
        const { dir } = await exportWithFrameworks();
        try {
            expect(await validateFrameworks(dir)).toEqual([]);
        } finally {
            await rm(dir, { recursive: true, force: true });
        }
    });

    it("fails on a missing, an extra, a twice-listed or a file-less item, a missing block item and other examples", async () => {
        const { dir, write, items } = await exportWithFrameworks();
        try {
            await write(
                "r/vue/index.json",
                items(["dialog", "dialog", "extra"]),
            );
            await rm(path.join(dir, "r/angular/dialog.json"));
            await write("embed/angular/manifest.json", {
                examples: [{ id: "dialog" }, { id: "other" }],
            });
            expect(await validateFrameworks(dir)).toEqual([
                'r/vue/index.json: "dialog" is listed twice (§7)',
                "r/vue/extra.json: is missing: r/vue/index.json lists it (§7)",
                'r/vue/index.json: the framework "vue" has no item "login-01": every framework has r/\'s items (§7)',
                'r/vue/index.json: the framework "vue" has an item r/ lacks, "extra" (§7)',
                'r/vue/index.json: example "login-01": block item "login-01" is not in r/vue/: the install command names it (§5.3, §7)',
                "r/angular/dialog.json: is missing: r/angular/index.json lists it (§7)",
                'embed/angular/manifest.json: other examples than embed/react/ (missing "login-01", extra "other"): every framework has every example (AGENTS.md "Frameworks")',
            ]);
            await rm(path.join(dir, "r/angular/index.json"));
            expect(await validateFrameworks(dir)).toContain(
                "r/angular/index.json: is missing (§5, §7)",
            );
        } finally {
            await rm(dir, { recursive: true, force: true });
        }
    });
});
