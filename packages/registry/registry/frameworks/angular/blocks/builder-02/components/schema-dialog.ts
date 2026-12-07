import { Component, computed, input } from "@angular/core";
import { LucideBraces } from "@lucide/angular";
import { CLICKABLE } from "#/atoms/clickable";
import { type FormField, schemaOf } from "#/blocks/builder-02/data";
import { foundation } from "#/families/foundation";
import { DIALOG } from "#/ui/dialog";

// The form as JSON, what the app stores and renders from: a dialog with
// the schema, read only, selectable to copy. It follows every change. The
// host renders nothing of its own (`<span fuiSchemaDialog>`, a `contents`
// host).
@Component({
    selector: "[fuiSchemaDialog]",
    // CLICKABLE before DIALOG: the trigger wears both, and the last
    // directive's host attributes win, so it is the `dialog-trigger` slot
    // (as React's Trigger rendering a Clickable.Button) with the button's look.
    imports: [CLICKABLE, DIALOG, LucideBraces],
    host: { class: "contents" },
    template: `
        <ng-container fuiDialogRoot>
            <button fuiDialogTrigger fuiClickableButton variant="outline" size="sm">
                <svg lucideBraces aria-hidden="true"></svg>
                View JSON
            </button>
            <ng-template fuiDialogPortal>
                <div fuiDialogBackdrop></div>
                <div fuiDialogContent>
                    <div fuiDialogHeader>
                        <h2 fuiDialogTitle>Form schema</h2>
                        <p fuiDialogDescription>The fields as your app stores them, in order.</p>
                    </div>
                    <div fuiDialogBody>
                        <!-- The browser makes the scrolling region a tab stop. -->
                        <pre [class]="code">{{ json() }}</pre>
                    </div>
                    <div fuiDialogFooter>
                        <button fuiDialogClose variant="outline" size="md">Close</button>
                    </div>
                </div>
            </ng-template>
        </ng-container>
    `,
})
export class SchemaDialog {
    readonly fields = input.required<FormField[]>();
    protected readonly json = computed(() =>
        JSON.stringify(schemaOf(this.fields()), null, 2),
    );
    protected readonly code = foundation.panel({
        class: [
            foundation.focusInset(),
            "max-h-80 overflow-auto p-3 font-mono text-xs",
        ],
    });
}
