import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vite";
import {
    exampleThemes,
    frameworkRegistry,
    REGISTRY,
} from "../shared/src/vite/framework-registry.ts";

// The Vue embed app (contract §5), served at `<base>/embed/vue/`: the same
// page, markup and messages as examples/react, rendering the registry's Vue
// sources in place (packages/registry/registry/frameworks/vue, with the
// shared files).
//
//   EMBED_BASE      public base, `<base>/embed/vue/` in an export
//   EMBED_OUT_DIR   where the build lands (default dist/)
export default defineConfig({
    base: process.env.EMBED_BASE ?? "/",
    plugins: [frameworkRegistry("vue"), vue(), tailwindcss(), exampleThemes()],
    // The registry's Vue resolves from its own package; one runtime. The
    // ecosystem adapters too: the registry's copy (installed with the
    // workspace's TypeScript) and this app's (TypeScript 6.0) are two
    // pnpm instances, and an example that imports the package (a model, a
    // composable) must share the registry's parts' context.
    resolve: {
        dedupe: [
            "vue",
            "@fragiola/calendar-vue",
            "@fragiola/data-grid-vue",
            "@fragiola/dnd-vue",
            "@fragiola/dockable-vue",
            "@fragiola/flow-vue",
            "@fragiola/gantt-vue",
            "@fragiola/grid-layout-vue",
            "@fragiola/pivot-table-vue",
            "@fragiola/query-builder-vue",
            "@fragiola/splitter-vue",
            "@fragiola/tree-vue",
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
