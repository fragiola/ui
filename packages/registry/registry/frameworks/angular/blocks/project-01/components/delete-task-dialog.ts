import { Component, input, output } from "@angular/core";
import { CLICKABLE } from "#/atoms/clickable";
import { ALERT_DIALOG } from "#/ui/alert-dialog";

// The delete confirmation: the task's name, what goes with it (its links),
// Cancel and Delete. Controlled: the details drawer's Delete opens it. The
// focus goes to the block's title once the task is gone: `finalFocus` is
// given the focus once the closing completes (`openChangeComplete`, then a
// task, after the dialog's own focus return), as React's AlertDialog's
// `finalFocus`. A component that renders the dialog
// (`contents`).
@Component({
    selector: "[fuiDeleteTaskDialog]",
    imports: [CLICKABLE, ALERT_DIALOG],
    host: { class: "contents" },
    template: `
        <ng-container
            fuiAlertDialogRoot
            [open]="open()"
            (openChange)="openChange.emit($event)"
            (openChangeComplete)="settled($event)"
        >
            <ng-template fuiAlertDialogPortal>
                <div fuiAlertDialogBackdrop></div>
                <div fuiAlertDialogContent>
                    <div fuiAlertDialogHeader>
                        <h2 fuiAlertDialogTitle>Delete {{ name() }}?</h2>
                        <p fuiAlertDialogDescription>The task and its links leave the roadmap. This cannot be undone.</p>
                    </div>
                    <div fuiAlertDialogFooter>
                        <button fuiAlertDialogClose variant="outline" size="md">Cancel</button>
                        <button fuiClickableButton [class]="danger" (click)="confirm.emit()">Delete task</button>
                    </div>
                </div>
            </ng-template>
        </ng-container>
    `,
})
export class DeleteTaskDialog {
    readonly open = input.required<boolean>();
    readonly name = input.required<string>();
    /** where the focus goes once it has closed */
    readonly finalFocus = input<HTMLElement | undefined>(undefined);
    readonly openChange = output<boolean>();
    readonly confirm = output<void>();
    protected readonly danger = "palette-danger";

    protected settled(open: boolean): void {
        // Once the dialog has given the focus back (to what had it before
        // it opened, the drawer's task): the title then takes it.
        const target = this.finalFocus();
        if (!open && target) setTimeout(() => target.focus());
    }
}
