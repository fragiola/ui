import path from "node:path";
import angular from "@analogjs/vite-plugin-angular";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";
import {
    exampleThemes,
    frameworkRegistry,
    REGISTRY,
} from "../shared/src/vite/framework-registry.ts";

// The Angular embed app (contract §5), served at `<base>/embed/angular/`: the
// same page, markup and messages as examples/react, rendering the registry's
// Angular sources in place (packages/registry/registry/frameworks/angular,
// with the shared files). Zoneless; the Angular compiler runs on this app's
// TypeScript 6.0 (tsconfig.app.json), as in fragiola/primitives.
//
//   EMBED_BASE      public base, `<base>/embed/angular/` in an export
//   EMBED_OUT_DIR   where the build lands (default dist/)
export default defineConfig({
    base: process.env.EMBED_BASE ?? "/",
    plugins: [
        frameworkRegistry("angular"),
        angular({ tsconfig: "tsconfig.app.json" }),
        tailwindcss(),
        exampleThemes(),
    ],
    // One Angular runtime. The ecosystem adapters too: the registry's copy
    // (installed with the workspace's TypeScript) and this app's (TypeScript
    // 6.0) are two pnpm instances, and an example that imports the package
    // (a model, an injection function) must share the registry's parts'
    // providers.
    resolve: {
        dedupe: [
            "@angular/core",
            "@angular/common",
            "@angular/platform-browser",
            "@fragiola/calendar-angular",
            "@fragiola/data-grid-angular",
            "@fragiola/dnd-angular",
            "@fragiola/dockable-angular",
            "@fragiola/flow-angular",
            "@fragiola/gantt-angular",
            "@fragiola/grid-layout-angular",
            "@fragiola/pivot-table-angular",
            "@fragiola/query-builder-angular",
            "@fragiola/splitter-angular",
            "@fragiola/tree-angular",
        ],
    },
    // The registry's static files, as a reader's project serves them from
    // its public/: Dockable's popout host page (popout.html).
    publicDir: path.join(REGISTRY, "public"),
    build: {
        outDir: process.env.EMBED_OUT_DIR ?? "dist",
        emptyOutDir: true,
    },
});
