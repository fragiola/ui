import { execFileSync } from "node:child_process";
import path from "node:path";
import { findFramework } from "../frameworks.ts";

// `node <registry>/scripts/typecheck-frameworks.ts` — the `typecheck` script
// of a framework's embed app (examples/vue, examples/angular). The app's
// tsconfig includes the registry's tree of that framework
// (registry/frameworks/<framework>/) with the shared files it reaches, so one
// run checks the registry's sources and the examples together, with the
// framework's own checker:
//
//   vue      vue-tsc (the SFCs' templates and scripts)
//   angular  ngc, Angular's compiler, with strict templates
//            (`angularCompilerOptions` in the app's tsconfig)
//
// Both run on the app's TypeScript 6.0: neither runs on TypeScript 7 yet,
// which the rest of the workspace uses (as in fragiola/primitives). React's
// typecheck is typecheck-bases.ts, once per base. Erasable syntax only.

const CHECKERS: Record<string, [string, string[]]> = {
    vue: ["vue-tsc", ["--noEmit", "-p", "tsconfig.json"]],
    angular: ["ngc", ["-p", "tsconfig.json"]],
};

function main(): void {
    const cwd = process.cwd();
    const framework = findFramework(
        process.env.FRAGIOLA_FRAMEWORK ?? path.basename(cwd),
    );
    const checker = CHECKERS[framework.name];
    if (!checker) {
        throw new Error(
            `${framework.name} is typechecked by typecheck-bases.ts, not here`,
        );
    }
    const [bin, args] = checker;
    console.log(`typecheck (${framework.name}: ${bin})`);
    try {
        execFileSync(path.join(cwd, "node_modules", ".bin", bin), args, {
            stdio: "inherit",
        });
    } catch {
        process.exit(1);
    }
}

if (import.meta.main) main();
