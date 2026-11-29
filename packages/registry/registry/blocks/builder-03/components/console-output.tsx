"use client";

import { CONSOLE_LINES } from "#/blocks/builder-03/data";

// The console border's panel: the dev server's output, as a log.
export function ConsoleOutput() {
    return (
        <pre
            role="log"
            aria-label="Console output"
            className="h-full overflow-auto p-3 font-mono text-xs leading-relaxed text-palette-accent/85"
        >
            {CONSOLE_LINES.join("\n")}
        </pre>
    );
}
