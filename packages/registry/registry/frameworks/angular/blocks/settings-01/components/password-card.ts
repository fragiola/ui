import { Component, signal } from "@angular/core";
import { LucideCircleCheck } from "@lucide/angular";
import { CLICKABLE } from "#/atoms/clickable";
import {
    changePassword,
    PASSWORD_HINT,
    type PasswordDraft,
    passwordErrors,
} from "#/blocks/settings-01/data";
import { CARD, CardRoot } from "#/ui/card";
import { FIELD } from "#/ui/field";
import { Form } from "#/ui/form";
import { PASSWORD_INPUT } from "#/ui/password-input";
import { Spinner } from "#/ui/spinner";
import { injectToastManager, type ToastData } from "#/ui/toast";

const EMPTY: PasswordDraft = { current: "", next: "", confirm: "" };

const FIELDS = [
    {
        key: "current",
        label: "Current password",
        autoComplete: "current-password",
    },
    { key: "next", label: "New password", autoComplete: "new-password" },
    {
        key: "confirm",
        label: "Confirm new password",
        autoComplete: "new-password",
    },
] as const;

let next = 0;

// The password: the current one, a new one with its rules and its
// confirmation. Update checks them, says what is wrong under each field and
// moves the focus to the first; a valid change waits on `changePassword`,
// clears the fields and ends in a toast. The host is the card
// (`<div fuiPasswordCard>`).
@Component({
    selector: "[fuiPasswordCard]",
    imports: [CLICKABLE, CARD, FIELD, Form, PASSWORD_INPUT, Spinner],
    hostDirectives: [CardRoot],
    template: `
        <div fuiCardHeader>
            <h3 fuiCardTitle [id]="id + '-title'">Password</h3>
            <p fuiCardDescription>Change it whenever you think someone else knows it.</p>
        </div>
        <form fuiForm novalidate [attr.aria-labelledby]="id + '-title'" [class]="bare" (submit)="submit($event)">
            <div fuiCardContent [class]="stack">
                @for (field of fields; track field.key) {
                    <div fuiFieldRoot [invalid]="!!errors()[field.key]">
                        <label fuiFieldLabel [attr.for]="id + '-' + field.key">{{ field.label }}</label>
                        <div fuiFieldRow>
                            <div
                                fuiPasswordInputRoot
                                [id]="id + '-' + field.key"
                                [name]="field.key"
                                [value]="draft()[field.key]"
                                (valueChange)="change(field.key, $event)"
                            >
                                <input
                                    fuiPasswordInputInput
                                    [attr.autocomplete]="field.autoComplete"
                                    [attr.aria-invalid]="errors()[field.key] ? true : null"
                                    [attr.aria-describedby]="errors()[field.key] || (field.key === 'next') ? id + '-' + field.key + '-note' : null"
                                />
                                <button fuiPasswordInputVisibilityTrigger aria-label="Show password"></button>
                            </div>
                        </div>
                        @if (errors()[field.key]; as error) {
                            <span *fuiFieldError="true; id: id + '-' + field.key + '-note'">{{ error }}</span>
                        } @else if (field.key === "next") {
                            <p fuiFieldDescription [id]="id + '-' + field.key + '-note'">{{ hint }}</p>
                        }
                    </div>
                }
            </div>
            <div fuiCardFooter [class]="actions">
                <button fuiClickableButton type="submit" [class]="primary" [disabled]="pending()">
                    @if (pending()) {
                        <svg fuiSpinner aria-hidden="true"></svg>
                    }
                    {{ pending() ? "Updating…" : "Update password" }}
                </button>
            </div>
        </form>
    `,
})
export class PasswordCard {
    protected readonly bare = "contents";
    protected readonly stack = "flex flex-col gap-4";
    protected readonly actions = "justify-end";
    protected readonly primary = "palette-neutral";
    readonly #toasts = injectToastManager<ToastData>();
    protected readonly id = `password-card-${next++}`;
    protected readonly fields = FIELDS;
    protected readonly hint = PASSWORD_HINT;
    protected readonly draft = signal(EMPTY);
    protected readonly errors = signal<ReturnType<typeof passwordErrors>>({});
    protected readonly pending = signal(false);

    protected change(key: keyof PasswordDraft, value: string) {
        this.draft.update((all) => ({ ...all, [key]: value }));
        this.errors.update(({ [key]: _cleared, ...rest }) => rest);
    }

    protected async submit(event: Event) {
        event.preventDefault();
        if (this.pending()) return;
        const found = passwordErrors(this.draft());
        this.errors.set(found);
        const first = FIELDS.find(({ key }) => found[key]);
        if (first) {
            document.getElementById(`${this.id}-${first.key}`)?.focus();
            return;
        }
        this.pending.set(true);
        await changePassword(this.draft());
        this.pending.set(false);
        this.draft.set(EMPTY);
        this.#toasts.add({
            title: "Password changed",
            description: "Use the new one the next time you sign in.",
            data: { icon: LucideCircleCheck, palette: "palette-green" },
        });
    }
}
