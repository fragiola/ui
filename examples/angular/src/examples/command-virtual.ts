import { Component, signal } from "@angular/core";
import { COMMAND_VIRTUAL } from "#/components/ui/command-virtual";

// A palette over 10,000 commands — every file of a large repository — that
// renders only the matches in view. Typing "settings" highlights the best
// match among thousands; the arrows, Home and End reach any of them. It is
// Command's twin: the same input, rows and empty state.
const AREAS = ["app", "billing", "settings", "reports", "auth"];

const FILES = Array.from({ length: 10_000 }, (_, i) => {
    const area = AREAS[i % AREAS.length] ?? "app";
    return { value: `src/${area}/module-${i + 1}.ts`, keywords: [area] };
});

@Component({
    selector: "example-command-virtual",
    imports: [COMMAND_VIRTUAL],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex w-full flex-col items-start gap-3 bg-palette-base text-palette-contrast">
            <div fuiCommandRoot class="h-auto max-w-md">
                <div fuiCommandInput aria-label="Go to file" placeholder="Go to file…"></div>
                <div fuiCommandVirtualList #list="fuiCommandVirtualList" [items]="files">
                    @for (row of list.rows(); track row.index) {
                        <div
                            fuiCommandItem
                            [fuiCommandVirtualRow]="row"
                            [value]="row.item.value"
                            [keywords]="row.item.keywords ?? []"
                            (itemSelect)="opened.set($event.value)"
                        >
                            <span class="truncate">{{ row.item.value }}</span>
                        </div>
                    }
                </div>
                <div fuiCommandEmpty>No file found.</div>
            </div>
            <span class="text-sm text-palette-accent/85">{{ opened() ? "Opened " + opened() + "." : "10,000 files." }}</span>
        </div>
    `,
})
export default class CommandVirtualExample {
    protected readonly files = FILES;
    protected readonly opened = signal<string | null>(null);
}
