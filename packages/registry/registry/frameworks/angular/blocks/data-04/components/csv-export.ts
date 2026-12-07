import {
    Component,
    computed,
    type ElementRef,
    input,
    output,
    viewChild,
} from "@angular/core";
import { LucideX } from "@lucide/angular";
import { CLICKABLE } from "#/atoms/clickable";
import { foundation } from "#/families/foundation";
import { CARD } from "#/ui/card";
import { CLIPBOARD } from "#/ui/clipboard";

/** React's useId: a unique id per card title. */
let ids = 0;

// The report as CSV, written by the package's export from the table as it
// shows it: the text, and a button that copies it, ready to paste into a
// spreadsheet. No download: the block has no file system. Dismiss hands
// the focus back to the button that exported it (`dismiss`, React's
// `onDismiss`). React's `headingRef` is `focusHeading()`, which the block
// calls. A component that renders the card (`contents`).
@Component({
    selector: "[fuiCsvExport]",
    imports: [LucideX, CLICKABLE, CARD, CLIPBOARD],
    host: { class: "contents" },
    template: `
        <div fuiCardRoot role="region" [attr.aria-labelledby]="titleId" [class]="card">
            <div fuiCardHeader>
                <h2 #heading fuiCardTitle [id]="titleId" tabindex="-1" [class]="title">CSV export</h2>
                <p fuiCardDescription>{{ description() }}</p>
                <div fuiCardAction [class]="action">
                    <div fuiClipboardRoot [value]="csv()" announcement="CSV copied">
                        <button fuiClipboardTrigger #trigger="fuiClipboardTrigger" [class]="copy"><span fuiClipboardIndicator></span>{{ trigger.state().copied ? "Copied" : "Copy CSV" }}</button>
                    </div>
                    <button
                        fuiClickableButton
                        variant="icon"
                        shape="square"
                        size="sm"
                        aria-label="Dismiss the export"
                        (click)="dismiss.emit()"
                    >
                        <svg lucideX></svg>
                    </button>
                </div>
            </div>
            <div fuiCardContent>
                <pre [class]="pre">{{ csv() }}</pre>
            </div>
        </div>
    `,
})
export class CsvExport {
    readonly csv = input.required<string>();
    readonly lines = input.required<number>();
    /** Dismiss pressed (React's onDismiss). */
    readonly dismiss = output<void>();

    // Out of the template, whose words the class guard reads.
    protected readonly description = computed(
        () => `${this.lines()} lines, as the table shows them.`,
    );
    protected readonly titleId = `data-04-export-${++ids}`;
    protected readonly card = "min-w-0";
    protected readonly title = "outline-none";
    protected readonly action = "flex items-center gap-1";
    protected readonly copy = "aspect-auto px-3";
    protected readonly pre = foundation.panel({
        class: [
            foundation.focusInset(),
            "max-h-48 overflow-auto p-3 font-mono text-xs",
        ],
    });

    private readonly heading =
        viewChild.required<ElementRef<HTMLHeadingElement>>("heading");

    /** Focuses the title. */
    focusHeading(): void {
        this.heading().nativeElement.focus();
    }
}
