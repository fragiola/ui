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
    // The registry's Vue resolves from its own package; one runtime. So does
    // an ecosystem adapter whose state is module-wide (Flow's flow refs: a
    // ref made by the example's copy is unknown to the registry's Root).
    resolve: { dedupe: ["vue", "@fragiola/flow-vue"] },
    build: {
        outDir: process.env.EMBED_OUT_DIR ?? "dist",
        emptyOutDir: true,
    },
});
