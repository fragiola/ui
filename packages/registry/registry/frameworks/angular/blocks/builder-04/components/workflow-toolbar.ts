import { Component, input, output } from "@angular/core";
import { LucideNetwork, LucidePlay, LucideShieldCheck } from "@lucide/angular";
import { ExportDialog } from "#/blocks/builder-04/components/export-dialog";
import { Spinner } from "#/ui/spinner";
import { TOOLBAR } from "#/ui/toolbar";

// What the workflow can do as a whole: tidy its steps into columns (and fit
// the view to them), validate it, run it on the sample record, and export
// it. Narrower than its labels, the buttons show their icons and keep
// their names. React's `onTidy`, `onValidate` and `onRun` are the `(tidy)`,
// `(validate)` and `(run)` outputs.
@Component({
    selector: "[fuiWorkflowToolbar]",
    imports: [
        ExportDialog,
        LucideNetwork,
        LucidePlay,
        LucideShieldCheck,
        Spinner,
        TOOLBAR,
    ],
    host: { class: "contents" },
    template: `
        <div fuiToolbarRoot aria-label="Workflow" [class]="root">
            <button fuiToolbarButton aria-label="Tidy up" (click)="tidy.emit()">
                <svg lucideNetwork aria-hidden="true"></svg>
                <span [class]="label">Tidy up</span>
            </button>
            <button fuiToolbarButton aria-label="Validate" (click)="validate.emit()">
                <svg lucideShieldCheck aria-hidden="true"></svg>
                <span [class]="label">Validate</span>
            </button>
            <button fuiToolbarButton [attr.aria-label]="running() ? 'Running' : 'Run'" [disabled]="running()" (click)="run.emit()">
                @if (running()) {
                    <svg fuiSpinner aria-hidden="true"></svg>
                } @else {
                    <svg lucidePlay aria-hidden="true"></svg>
                }
                <span [class]="label">{{ running() ? "Running…" : "Run" }}</span>
            </button>
            <div fuiToolbarSeparator></div>
            <div fuiExportDialog [json]="json()"></div>
        </div>
    `,
})
export class WorkflowToolbar {
    readonly running = input.required<boolean>();
    readonly json = input.required<string>();
    readonly tidy = output();
    readonly validate = output();
    readonly run = output();
    protected readonly root = "shrink-0";
    protected readonly label = "hidden @2xl:inline";
}
