import { Component, computed, input, output, signal } from "@angular/core";
import { CLICKABLE } from "#/atoms/clickable";
import type { User } from "#/blocks/data-01/data";
import { ALERT_DIALOG } from "#/ui/alert-dialog";
import { Spinner } from "#/ui/spinner";

// The delete confirmation: who is removed (one name, or how many), Cancel
// and Delete. `confirm` runs the removal (a function input, so the dialog
// waits on it, as React's `onConfirm`); the dialog closes when it is done.
// Controlled: a row's Delete and the bulk bar's open it with their users
// (`open`, `(openChange)`). `finalFocus`, where the focus goes once it has
// closed when the opener is gone, is given the focus when the closing
// completes (`openChangeComplete`). A component that renders the dialog
// (`contents`).
@Component({
    selector: "[fuiDeleteDialog]",
    imports: [CLICKABLE, ALERT_DIALOG, Spinner],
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
                        <h2 fuiAlertDialogTitle>{{ title() }}</h2>
                        <p fuiAlertDialogDescription>{{ description() }}</p>
                    </div>
                    <div fuiAlertDialogFooter>
                        <button fuiAlertDialogClose variant="outline" size="md">Cancel</button>
                        <button fuiClickableButton [class]="danger" [disabled]="pending()" (click)="run()">
                            @if (pending()) {
                                <svg fuiSpinner aria-hidden="true"></svg>
                            }
                            {{ pending() ? "Deleting…" : "Delete" }}
                        </button>
                    </div>
                </div>
            </ng-template>
        </ng-container>
    `,
})
export class DeleteDialog {
    readonly open = input.required<boolean>();
    readonly users = input.required<readonly User[]>();
    readonly confirm = input.required<() => Promise<void>>();
    /** where the focus goes on close, when the opener is gone */
    readonly finalFocus = input<HTMLElement | undefined>(undefined);
    readonly openChange = output<boolean>();
    protected readonly danger = "palette-danger";
    protected readonly pending = signal(false);
    private readonly one = computed(() => {
        const users = this.users();
        return users.length === 1 ? users[0] : undefined;
    });
    protected readonly title = computed(() => {
        const one = this.one();
        return one
            ? `Delete ${one.name}?`
            : `Delete ${this.users().length} users?`;
    });
    protected readonly description = computed(() => {
        const one = this.one();
        return one
            ? `${one.email} loses access to the workspace at once. This cannot be undone.`
            : "They lose access to the workspace at once. This cannot be undone.";
    });

    protected async run(): Promise<void> {
        this.pending.set(true);
        try {
            await this.confirm()();
        } finally {
            this.pending.set(false);
        }
    }

    protected settled(open: boolean): void {
        if (!open) this.finalFocus()?.focus();
    }
}
