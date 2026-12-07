import tailwindcss from "@tailwindcss/vite";
import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vite";
import {
    exampleThemes,
    frameworkRegistry,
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
    // ecosystem adapters too: pnpm installs one copy for the registry
    // (TypeScript 7) and one for this app (TypeScript 6, vue-tsc), and a
    // part's context (QueryBuilder.Root's) must be the one an example's
    // composable reads.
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
    build: {
        outDir: process.env.EMBED_OUT_DIR ?? "dist",
        emptyOutDir: true,
    },
});
