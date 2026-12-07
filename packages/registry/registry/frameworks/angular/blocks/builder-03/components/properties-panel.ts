import { Component, computed, input } from "@angular/core";
import { LucideFileQuestion } from "@lucide/angular";
import { FILES } from "#/blocks/builder-03/data";
import { EMPTY } from "#/ui/empty";

// What the active editor tab holds: the file's name, its path, its
// language and its size. It follows the tab in front of the active
// tabset, whichever way it got there (a click on a tab, the explorer, a
// close that brought another forward). The host renders no box of its own.
@Component({
    selector: "[fuiPropertiesPanel]",
    imports: [EMPTY, LucideFileQuestion],
    host: { class: "contents" },
    template: `
        @if (file(); as file) {
            <section aria-label="File properties" [class]="section">
                <h2 [class]="name">{{ file.name }}</h2>
                <dl [class]="list">
                    @for (row of rows(); track row[0]) {
                        <div [class]="pair">
                            <dt [class]="term">{{ row[0] }}</dt>
                            <dd [class]="value">{{ row[1] }}</dd>
                        </div>
                    }
                </dl>
            </section>
        } @else {
            <div fuiEmptyRoot>
                <div fuiEmptyHeader>
                    <span fuiEmptyIcon><svg lucideFileQuestion aria-hidden="true"></svg></span>
                    <h2 fuiEmptyTitle>No file open</h2>
                    <p fuiEmptyDescription>Open a file from the explorer to see its properties.</p>
                </div>
            </div>
        }
    `,
})
export class PropertiesPanel {
    readonly fileId = input.required<string | undefined>();
    readonly openCount = input.required<number>();
    protected readonly section = "flex flex-col gap-3 p-3";
    protected readonly name = "font-medium break-all";
    protected readonly list =
        "grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-2 text-sm";
    protected readonly pair = "contents";
    protected readonly term = "text-palette-accent/85";
    protected readonly value = "font-mono text-xs leading-5 break-all";

    protected readonly file = computed(() => {
        const id = this.fileId();
        return id ? FILES[id] : undefined;
    });
    protected readonly rows = computed((): [string, string][] => {
        const file = this.file();
        if (!file) return [];
        return [
            ["Path", file.path],
            ["Language", file.language],
            ["Lines", String(file.source.split("\n").length)],
            ["Size", `${new Blob([file.source]).size} bytes`],
            ["Open tabs", String(this.openCount())],
        ];
    });
}
