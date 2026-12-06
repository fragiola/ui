import { existsSync } from "node:fs";
import path from "node:path";
import { defineConfig } from "vitest/config";

// `#/` as the registry's tsconfig resolves it: the default base's copy,
// else the shared file. Only a test that runs a registry file needs it
// (most read the sources instead).
const ROOTS = ["registry/bases/primitives", "registry"].map((root) =>
    path.resolve(import.meta.dirname, root),
);

export default defineConfig({
    plugins: [
        {
            name: "registry-hash-imports",
            enforce: "pre",
            resolveId(source) {
                if (!source.startsWith("#/")) return null;
                for (const root of ROOTS) {
                    for (const extension of [
                        ".ts",
                        ".tsx",
                        "/index.ts",
                        "/index.tsx",
                    ]) {
                        const file = path.join(
                            root,
                            `${source.slice(2)}${extension}`,
                        );
                        if (existsSync(file)) return file;
                    }
                }
                return null;
            },
        },
    ],
    test: {
        include: ["tests/**/*.test.ts"],
        testTimeout: 60000,
    },
});
