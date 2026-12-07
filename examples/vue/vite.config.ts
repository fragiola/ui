import { readFileSync } from "node:fs";
import tailwindcss from "@tailwindcss/vite";
import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vite";
import {
    exampleThemes,
    frameworkRegistry,
} from "../shared/src/vite/framework-registry.ts";

// The ecosystem's Vue adapters (`@fragiola/<lib>-vue`), each one copy for
// the app and the registry: pnpm installs a copy per TypeScript peer (this
// app pins 6.0.3, the registry 7), and a model API imported by an example
// (`usePivotTableRef`, `usePivotTableState`) must share its context and refs
// with the parts the registry renders.
const ADAPTERS = Object.keys(
    JSON.parse(readFileSync(new URL("package.json", import.meta.url), "utf8"))
        .dependencies,
).filter((name) => /^@fragiola\/[\w-]+-vue$/.test(name));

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
    // The registry's Vue and adapters resolve from this app; one runtime.
    resolve: { dedupe: ["vue", ...ADAPTERS] },
    build: {
        outDir: process.env.EMBED_OUT_DIR ?? "dist",
        emptyOutDir: true,
    },
});
