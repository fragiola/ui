import { Component, computed, signal } from "@angular/core";
import { LucideCircleCheck } from "@lucide/angular";
import { CLICKABLE } from "#/atoms/clickable";
import { ATOMS_FIELDS } from "#/atoms/fields";
import { SettingsSection } from "#/blocks/settings-01/components/settings-section";
import { DELETE_PHRASE, deleteAccount } from "#/blocks/settings-01/data";
import { ALERT_DIALOG } from "#/ui/alert-dialog";
import { CARD } from "#/ui/card";
import { FIELD } from "#/ui/field";
import { Spinner } from "#/ui/spinner";
import { injectToastManager, type ToastData } from "#/ui/toast";

// The danger zone: deleting the account, behind a confirmation that asks
// for a phrase to be typed. Delete is enabled once it matches; it waits on
// `deleteAccount`, closes the dialog and ends in a toast. The host is
// `contents`: the section is its own.
@Component({
    selector: "[fuiDangerSection]",
    imports: [
        CLICKABLE,
        ATOMS_FIELDS,
        SettingsSection,
        ALERT_DIALOG,
        CARD,
        FIELD,
        Spinner,
    ],
    host: { class: "contents" },
    template: `
        <section fuiSettingsSection section="danger" heading="Danger zone" description="Changes here cannot be undone.">
            <div fuiCardRoot>
                <div fuiCardHeader>
                    <h3 fuiCardTitle>Delete account</h3>
                    <p fuiCardDescription>Removes your profile, your documents and your access to every workspace.</p>
                </div>
                <div fuiCardFooter>
                    <ng-container fuiAlertDialogRoot [open]="open()" (openChange)="toggle($event)">
                        <button fuiAlertDialogTrigger fuiClickableButton [class]="danger">Delete account</button>
                        <ng-template fuiAlertDialogPortal>
                            <div fuiAlertDialogBackdrop></div>
                            <div fuiAlertDialogContent>
                                <div fuiAlertDialogHeader>
                                    <h2 fuiAlertDialogTitle>Delete your account?</h2>
                                    <p fuiAlertDialogDescription>Type “{{ phraseToType }}” to confirm. This cannot be undone.</p>
                                </div>
                                <div fuiFieldRoot>
                                    <label fuiFieldLabel>Confirmation</label>
                                    <div fuiFieldRow>
                                        <div fuiFieldBody>
                                            <input fuiInput autocomplete="off" [value]="phrase()" [placeholder]="phraseToType" (valueChange)="phrase.set($event)" />
                                        </div>
                                    </div>
                                </div>
                                <div fuiAlertDialogFooter>
                                    <button fuiAlertDialogClose variant="outline" size="md">Cancel</button>
                                    <button fuiClickableButton [class]="danger" [disabled]="!confirmed() || pending()" (click)="remove()">
                                        @if (pending()) {
                                            <svg fuiSpinner aria-hidden="true"></svg>
                                        }
                                        {{ pending() ? "Deleting…" : "Delete account" }}
                                    </button>
                                </div>
                            </div>
                        </ng-template>
                    </ng-container>
                </div>
            </div>
        </section>
    `,
})
export class DangerSection {
    protected readonly danger = "palette-danger";
    readonly #toasts = injectToastManager<ToastData>();
    protected readonly phraseToType = DELETE_PHRASE;
    protected readonly open = signal(false);
    protected readonly phrase = signal("");
    protected readonly pending = signal(false);
    protected readonly confirmed = computed(
        () => this.phrase().trim().toLowerCase() === DELETE_PHRASE,
    );

    protected toggle(next: boolean) {
        this.open.set(next);
        if (next) this.phrase.set("");
    }

    protected async remove() {
        this.pending.set(true);
        try {
            await deleteAccount();
        } finally {
            this.pending.set(false);
        }
        this.open.set(false);
        this.#toasts.add({
            title: "Account scheduled for deletion",
            description: "It is removed in 30 days; sign in to cancel.",
            data: { icon: LucideCircleCheck, palette: "palette-green" },
        });
    }
}
