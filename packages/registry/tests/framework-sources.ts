import { readdir } from "node:fs/promises";
import path from "node:path";

// The registry's sources in every framework (frameworks.ts), for the guards
// that read classes: React's `.ts` and `.tsx`, Vue's single-file components
// and Angular's `.ts` (its templates and host bindings are strings in the
// decorator). A guard that walks the registry with this reader holds the
// three frameworks to one rule.

/** A registry source file in any framework. */
export const SOURCE_FILE = /\.(?:tsx?|vue)$/;

/** Every source file under `dir` whose name matches `pattern` (every framework's by default). */
export async function sourceFiles(
    dir: string,
    pattern: RegExp = SOURCE_FILE,
): Promise<string[]> {
    const files: string[] = [];
    for (const entry of await readdir(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory())
            files.push(...(await sourceFiles(full, pattern)));
        else if (pattern.test(entry.name)) files.push(full);
    }
    return files;
}

/** The text of the call whose opening parenthesis is at `open`. */
export function callAt(text: string, open: number): string {
    let depth = 0;
    for (let i = open; i < text.length; i++) {
        if (text[i] === "(") depth++;
        else if (text[i] === ")" && --depth === 0) {
            return text.slice(open, i + 1);
        }
    }
    return text.slice(open);
}

/**
 * One element's class lists in a source: every `cn(…)` and `tv(…)` call (in
 * a React component, a Vue script or an Angular directive), and every static
 * `class="…"` attribute of a Vue or Angular template.
 */
export function classLists(text: string): string[] {
    const calls = [...text.matchAll(/(?<![\w.])(?:cn|tv)\(/g)].map((match) =>
        callAt(text, match.index + match[0].length - 1),
    );
    const attributes = [
        ...text.matchAll(/(?<![\w:[.-])class\s*=\s*"([^"]*)"/g),
    ].map(([, list]) => list ?? "");
    return [...calls, ...attributes];
}
