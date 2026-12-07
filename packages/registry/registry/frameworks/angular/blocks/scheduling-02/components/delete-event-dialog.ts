import { Component, input, output } from "@angular/core";
import { CLICKABLE } from "#/atoms/clickable";
import { ALERT_DIALOG } from "#/ui/alert-dialog";

/** What a deletion removes: the one occurrence, or the whole event. */
export type DeleteScope = "this" | "all";

// The delete confirmation: the event's title, Cancel and Delete. A
// recurring event offers both scopes: this occurrence alone, or every one.
// Controlled: the event dialog's Delete opens it (`open`, `(openChange)`);
// `(confirm)` hands over the scope picked. `finalFocus`, where the focus
// goes once it has closed (what opened it is gone), is asked when the
// closing completes (`openChangeComplete`). A component that renders the
// dialog (`contents`).
@Component({
    selector: "[fuiDeleteEventDialog]",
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
                        <h2 fuiAlertDialogTitle>Delete “{{ title() }}”?</h2>
                        <p fuiAlertDialogDescription>{{ recurring() ? "This event repeats. Delete this one only, or every event of the series." : "It is removed from the team's calendar for everyone." }}</p>
                    </div>
                    <div fuiAlertDialogFooter>
                        <button fuiAlertDialogClose variant="outline" size="md">Cancel</button>
                        @if (recurring()) {
                            <button fuiClickableButton variant="outline" [class]="danger" (click)="confirm.emit('this')">Delete this event</button>
                        }
                        <button fuiClickableButton [class]="danger" (click)="confirm.emit('all')">{{ recurring() ? "Delete all events" : "Delete" }}</button>
                    </div>
                </div>
            </ng-template>
        </ng-container>
    `,
})
export class DeleteEventDialog {
    readonly open = input.required<boolean>();
    readonly title = input.required<string>();
    readonly recurring = input.required<boolean>();
    /** where the focus goes on close: what opened it is gone */
    readonly finalFocus = input<(() => HTMLElement | null) | undefined>(
        undefined,
    );
    readonly openChange = output<boolean>();
    readonly confirm = output<DeleteScope>();
    protected readonly danger = "palette-danger";

    protected settled(open: boolean): void {
        if (!open) this.finalFocus()?.()?.focus();
    }
}
