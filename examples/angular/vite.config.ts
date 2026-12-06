import angular from "@analogjs/vite-plugin-angular";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";
import {
    exampleThemes,
    frameworkRegistry,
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
    resolve: {
        dedupe: [
            "@angular/core",
            "@angular/common",
            "@angular/platform-browser",
        ],
    },
    build: {
        outDir: process.env.EMBED_OUT_DIR ?? "dist",
        emptyOutDir: true,
    },
});
