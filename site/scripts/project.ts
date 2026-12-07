import { BLOCKS } from "../../examples/shared/src/meta/blocks.ts";
import { BASES } from "../../packages/registry/bases.ts";
import {
    DEFAULT_FRAMEWORK,
    FRAMEWORKS,
} from "../../packages/registry/frameworks.ts";
import { CONTRACT, type ProjectJson } from "./validate.ts";

// The frameworks (packages/registry/frameworks.ts), the default first: its
// registry is r/ (with its bases), every other one r/<framework>/ (v1.10 §7).
const ORDERED = [
    DEFAULT_FRAMEWORK,
    ...FRAMEWORKS.filter((framework) => !framework.default),
];

// <out>/project.json (contract §2).
export const PROJECT: ProjectJson = {
    contract: CONTRACT,
    slug: "ui",
    title: "Fragiola UI",
    description:
        "A copy-paste component library for React, Vue and Angular on Fragiola Primitives and Tailwind v4. Six colour roles, any number of palettes.",
    frameworks: ORDERED.map((framework) => framework.name),
    defaultFramework: DEFAULT_FRAMEWORK.name,
    // v1.5: the landing's adapters row; Fragiola UI has no framework-free core
    adapters: ORDERED.map((framework) => framework.name),
    // v1.10: a registry per framework, each with its install command (§2, §7)
    registry: {
        namespace: "@fragiola",
        frameworks: Object.fromEntries(
            ORDERED.map((framework) => [
                framework.name,
                { command: framework.command },
            ]),
        ),
    },
    repository: "https://github.com/fragiola/ui",
    // v1.2: topics for the landing's structured data only, never shown.
    keywords: [
        "react components",
        "vue components",
        "angular components",
        "design system",
        "shadcn registry",
        "fragiola primitives",
        "base ui",
        "tailwind css",
    ],
    // v1.6: the theme builder, full-page at /ui/create/
    // (examples/react/create.html).
    create: {
        title: "Create",
        description:
            "Build your theme: pick a colour and the five design axes, see dozens of components follow live, then copy the CSS.",
        framework: "react",
    },
    // v1.8: the registry's bases (packages/registry/bases.ts), the default
    // first; the others export r/<base>/ and embed/react/<base>/ (§5.6, §7).
    // v1.10: they are React's, the registry's first framework (§2)
    bases: [
        ...BASES.filter((base) => base.default),
        ...BASES.filter((base) => !base.default),
    ].map(({ name, title, default: isDefault }) => ({
        name,
        title,
        ...(isDefault ? { default: true } : {}),
        framework: DEFAULT_FRAMEWORK.name,
    })),
    // v1.9: the Blocks page, /ui/blocks/ and /ui/blocks/<category>/
    // (examples/shared/src/meta/blocks.ts); the blocks are the manifest's examples with a
    // `block` (§5.3)
    blocks: BLOCKS,
};
