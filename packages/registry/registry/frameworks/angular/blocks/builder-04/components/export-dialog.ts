import { Component, input } from "@angular/core";
import { LucideBraces } from "@lucide/angular";
import { foundation } from "#/families/foundation";
import { CLIPBOARD } from "#/ui/clipboard";
import { DIALOG } from "#/ui/dialog";
import { TOOLBAR } from "#/ui/toolbar";

// The workflow as JSON: the flow document, what `createFlowModel` loads
// back and the app stores. Read only and selectable, with a copy button
// that announces the copy. It follows every change. Its trigger is a
// Toolbar button, in the toolbar it sits in (the host renders nothing of
// its own).
@Component({
    selector: "[fuiExportDialog]",
    // TOOLBAR before DIALOG: the trigger wears both, and the last directive's
    // host attributes win, so it is the `dialog-trigger` slot (as React's
    // Trigger rendering a Toolbar.Button) with the Toolbar button's look.
    imports: [CLIPBOARD, LucideBraces, TOOLBAR, DIALOG],
    host: { class: "contents" },
    template: `
        <ng-container fuiDialogRoot>
            <button fuiDialogTrigger fuiToolbarButton aria-label="Export JSON">
                <svg lucideBraces aria-hidden="true"></svg>
                <span [class]="label">Export JSON</span>
            </button>
            <ng-template fuiDialogPortal>
                <div fuiDialogBackdrop></div>
                <div fuiDialogContent>
                    <div fuiDialogHeader>
                        <h2 fuiDialogTitle>Export workflow</h2>
                        <p fuiDialogDescription>The steps and their connections as a flow document, ready to store and load again.</p>
                    </div>
                    <div fuiDialogBody>
                        <!-- The browser makes the scrolling region a tab stop. -->
                        <pre [class]="code">{{ json() }}</pre>
                    </div>
                    <div fuiDialogFooter>
                        <div fuiClipboardRoot [value]="json()" announcement="Workflow JSON copied">
                            <button fuiClipboardTrigger #trigger="fuiClipboardTrigger" [class]="copy"><span fuiClipboardIndicator></span>{{ trigger.state().copied ? "Copied" : "Copy JSON" }}</button>
                        </div>
                        <button fuiDialogClose variant="outline" size="md">Close</button>
                    </div>
                </div>
            </ng-template>
        </ng-container>
    `,
})
export class ExportDialog {
    readonly json = input.required<string>();
    protected readonly label = "hidden @2xl:inline";
    protected readonly code = foundation.panel({
        class: [
            foundation.focusInset(),
            "max-h-80 overflow-auto p-3 font-mono text-xs",
        ],
    });
    protected readonly copy = "aspect-auto px-3";
}
