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
    // The registry's Vue resolves from its own package; one runtime. So do
    // the ecosystem's Vue adapters: an example imports the model API from
    // the adapter its item wraps, and the app's copy (installed for this
    // app's TypeScript) and the registry's must be one module, or a
    // composable finds no Root (each copy has its own injection keys).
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
