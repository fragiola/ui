import { Component } from "@angular/core";
import { CONSOLE_LINES } from "#/blocks/builder-03/data";

// The console border's panel: the dev server's output, as a log. The host
// is the `<pre>` (`<pre fuiConsoleOutput>`).
@Component({
    selector: "[fuiConsoleOutput]",
    host: {
        role: "log",
        "aria-label": "Console output",
        class: "h-full overflow-auto p-3 font-mono text-xs leading-relaxed text-palette-accent/85",
    },
    template: "{{ text }}",
})
export class ConsoleOutput {
    protected readonly text = CONSOLE_LINES.join("\n");
}
