import path from "node:path";
import type { Plugin } from "vite";
import { THEMES } from "../meta/gallery.ts";

// How a framework's embed app renders the registry in place (examples/vue,
// examples/angular; React's, with its bases, is examples/react/vite.shared.ts).
//
// The examples import the registry the way a reader's project does after
// installing it, with `#/` in place of `@/` (contract §6):
// `#/components/ui/card`, `#/lib/cn`. The registry's own sources import each
// other by their source layout (`#/ui/…`, `#/families/…`). Both resolve to
// the framework's copy (packages/registry/registry/frameworks/<framework>/)
// when there is one, else to the shared file (frameworks.ts).
export const REGISTRY = path.resolve(
    import.meta.dirname,
    "../../../../packages/registry/registry",
);

export function frameworkRegistry(framework: string): Plugin {
    const dirs = [path.join(REGISTRY, "frameworks", framework), REGISTRY];
    return {
        name: "framework-registry",
        enforce: "pre",
        async resolveId(source, importer, options) {
            const match = /^#\/(?:components\/)?(.*)$/.exec(source);
            if (!match) return null;
            for (const dir of dirs) {
                const resolved = await this.resolve(
                    path.join(dir, match[1] ?? ""),
                    importer,
                    { ...options, skipSelf: true },
                );
                if (resolved) return resolved;
            }
            return null;
        },
    };
}

// The pre-paint script in index.html needs the theme list before any module
// runs; it is written into the page instead of kept in a second copy.
export function exampleThemes(): Plugin {
    const themes = THEMES.map(({ name, scheme }) => ({ name, scheme }));
    return {
        name: "example-themes",
        transformIndexHtml: (html) =>
            html.replace("__EXAMPLE_THEMES__", JSON.stringify(themes)),
    };
}
