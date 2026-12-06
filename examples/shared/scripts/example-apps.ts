import path from "node:path";
import {
    type Framework,
    findFramework,
    frameworkManifest,
} from "../../../packages/registry/frameworks.ts";

// Each framework's embed app (examples/<framework>): where its examples are,
// what one file is, and which imports are the framework itself (left out of
// an example's `packages`). The manifest builder and check:embeds read it,
// so the three apps answer the same contract (§5) the same way.
//
// The framework is FRAGIOLA_FRAMEWORK, else the app the script runs in
// (`pnpm --filter examples-vue build` runs in examples/vue), else React.
// Runs with Node's own type stripping: erasable syntax only.

export type ExampleApp = {
    framework: Framework;
    /** The app's folder. */
    dir: string;
    /** Where its examples are, one file per id. */
    examplesDir: string;
    /** An example's file extension: `.tsx`, `.vue`, `.ts`. */
    extension: string;
    /** The code panel's language for an example's file. */
    lang: string;
    /** The framework's own packages, never listed as an example's `packages`. */
    runtime: string[];
    /** The registry manifest the app's examples install from, relative to packages/registry. */
    registryManifest: string;
};

const EXAMPLES = path.resolve(import.meta.dirname, "../..");

const APPS: Record<
    string,
    { extension: string; lang: string; runtime: string[] }
> = {
    react: { extension: ".tsx", lang: "tsx", runtime: ["react", "react-dom"] },
    vue: { extension: ".vue", lang: "vue", runtime: ["vue"] },
    angular: {
        extension: ".ts",
        lang: "ts",
        runtime: ["@angular/core", "@angular/common"],
    },
};

/** The framework a script runs for. */
export function currentFramework(
    env: Record<string, string | undefined> = process.env,
    cwd: string = process.cwd(),
): Framework {
    if (env.FRAGIOLA_FRAMEWORK) return findFramework(env.FRAGIOLA_FRAMEWORK);
    const here = path.relative(EXAMPLES, cwd).split(path.sep)[0] ?? "";
    return here in APPS ? findFramework(here) : findFramework("react");
}

export function exampleApp(framework: Framework): ExampleApp {
    const app = APPS[framework.name];
    if (!app) throw new Error(`No embed app for ${framework.name}`);
    const dir = path.join(EXAMPLES, framework.name);
    return {
        framework,
        dir,
        examplesDir: path.join(dir, "src", "examples"),
        ...app,
        registryManifest: framework.default
            ? "registry.json"
            : frameworkManifest(framework),
    };
}
