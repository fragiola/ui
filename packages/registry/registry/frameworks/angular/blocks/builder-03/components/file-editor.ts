import { Component, computed, input } from "@angular/core";
import { FILES } from "#/blocks/builder-03/data";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";

// An editor tab's content: the file's source, read only, with its line
// numbers. The browser makes the scrolling region a tab stop, so the
// keyboard can scroll it; the ring is the inset one. The host renders no
// box of its own; an unknown file renders nothing.
@Component({
    selector: "[fuiFileEditor]",
    host: { class: "contents" },
    template: `
        @if (lines(); as lines) {
            <pre [class]="pre">@for (line of lines; track $index) {<span [class]="row"><span aria-hidden="true" [class]="number">{{ numberOf($index) }}</span>{{ line }}</span>}</pre>
        }
    `,
})
export class FileEditor {
    readonly fileId = input.required<string>();
    protected readonly pre = cn(
        foundation.focusInset(),
        "h-full overflow-auto p-4 font-mono text-xs leading-relaxed",
    );
    protected readonly row = "block";
    protected readonly number =
        "inline-block w-8 pe-3 text-end text-palette-accent/85 select-none";
    protected numberOf(index: number): number {
        return index + 1;
    }
    protected readonly lines = computed(
        () => FILES[this.fileId()]?.source.split("\n") ?? null,
    );
}
