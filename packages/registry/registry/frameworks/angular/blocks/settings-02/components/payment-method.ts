import { Component, signal } from "@angular/core";
import { LucideCircleCheck, LucideCreditCard } from "@lucide/angular";
import { CLICKABLE } from "#/atoms/clickable";
import { ATOMS_FIELDS } from "#/atoms/fields";
import {
    type CardDraft,
    cardErrors,
    CARD as FIXTURE,
    savePaymentMethod,
} from "#/blocks/settings-02/data";
import { CARD, CardRoot } from "#/ui/card";
import { DIALOG } from "#/ui/dialog";
import { FIELD } from "#/ui/field";
import { Form } from "#/ui/form";
import { Spinner } from "#/ui/spinner";
import { injectToastManager, type ToastData } from "#/ui/toast";

const EMPTY: CardDraft = { holder: "", number: "", expiry: "", cvc: "" };

const FIELDS = [
    {
        key: "holder",
        label: "Name on card",
        autoComplete: "cc-name",
        inputMode: undefined,
        placeholder: undefined,
    },
    {
        key: "number",
        label: "Card number",
        autoComplete: "cc-number",
        inputMode: "numeric",
        placeholder: "1234 5678 9012 3456",
    },
    {
        key: "expiry",
        label: "Expiry",
        autoComplete: "cc-exp",
        inputMode: "numeric",
        placeholder: "MM/YY",
    },
    {
        key: "cvc",
        label: "CVC",
        autoComplete: "cc-csc",
        inputMode: "numeric",
        placeholder: undefined,
    },
] as const;

// The card on file, and Edit: a dialog with the card's fields, checked on
// save (what is wrong under each field, the focus on the first). A valid
// card waits on `savePaymentMethod`, replaces the one shown, closes the
// dialog and ends in a toast. The host is the card (`<div fuiPaymentMethod>`).
@Component({
    selector: "[fuiPaymentMethod]",
    imports: [
        LucideCreditCard,
        CLICKABLE,
        ATOMS_FIELDS,
        CARD,
        DIALOG,
        FIELD,
        Form,
        Spinner,
    ],
    hostDirectives: [CardRoot],
    template: `
        <div fuiCardHeader>
            <h2 fuiCardTitle>Payment method</h2>
            <p fuiCardDescription>Charged on the 1st.</p>
        </div>
        <div fuiCardContent>
            <div [class]="row">
                <svg lucideCreditCard aria-hidden="true" [class]="icon"></svg>
                <div [class]="details">
                    <span [class]="strong">{{ card().brand }} ending in {{ card().last4 }}</span>
                    <span [class]="meta">{{ card().holder }} · Expires {{ card().expiry }}</span>
                </div>
            </div>
        </div>
        <div fuiCardFooter [class]="actions">
            <ng-container fuiDialogRoot [open]="open()" (openChange)="toggle($event)">
                <button fuiDialogTrigger fuiClickableButton variant="outline">Edit</button>
                <ng-template fuiDialogPortal>
                    <div fuiDialogBackdrop></div>
                    <div fuiDialogContent>
                        <form fuiForm novalidate [class]="bare" (submit)="save($event)">
                            <div fuiDialogHeader>
                                <h2 fuiDialogTitle>Edit payment method</h2>
                                <p fuiDialogDescription>The card replaces {{ card().brand }} ending in {{ card().last4 }}.</p>
                            </div>
                            <div fuiDialogBody [class]="grid">
                                @for (field of fields; track field.key) {
                                    <div
                                        fuiFieldRoot
                                        [invalid]="!!errors()[field.key]"
                                        [class]="span(field.key)"
                                    >
                                        <label fuiFieldLabel>{{ field.label }}</label>
                                        <div fuiFieldRow>
                                            <div fuiFieldBody>
                                                <input
                                                    fuiInput
                                                    [name]="field.key"
                                                    [attr.autocomplete]="field.autoComplete"
                                                    [attr.inputmode]="field.inputMode ?? null"
                                                    [attr.placeholder]="field.placeholder ?? null"
                                                    [value]="draft()[field.key]"
                                                    (valueChange)="change(field.key, $event)"
                                                />
                                            </div>
                                        </div>
                                        @if (errors()[field.key]; as error) {
                                            <span *fuiFieldError="true">{{ error }}</span>
                                        }
                                    </div>
                                }
                            </div>
                            <div fuiDialogFooter>
                                <button fuiDialogClose variant="outline" size="md">Cancel</button>
                                <button fuiClickableButton type="submit" [class]="primary" [disabled]="pending()">
                                    @if (pending()) {
                                        <svg fuiSpinner aria-hidden="true"></svg>
                                    }
                                    {{ pending() ? "Saving…" : "Save card" }}
                                </button>
                            </div>
                        </form>
                    </div>
                </ng-template>
            </ng-container>
        </div>
    `,
})
export class PaymentMethod {
    protected readonly row = "flex items-center gap-3";
    protected readonly icon = "size-icon-lg shrink-0";
    protected readonly details = "flex min-w-0 flex-col";
    protected readonly strong = "font-medium";
    protected readonly meta = "text-xs text-palette-accent/85";
    protected readonly actions = "justify-end";
    protected readonly bare = "contents";
    protected readonly grid = "grid grid-cols-2 gap-4";
    protected readonly primary = "palette-neutral";
    private readonly toasts = injectToastManager<ToastData>();
    protected readonly fields = FIELDS;
    /** The name and the number take the whole row. */
    protected span(key: keyof CardDraft) {
        return key === "holder" || key === "number" ? "col-span-2" : "";
    }
    protected readonly card = signal(FIXTURE);
    protected readonly open = signal(false);
    protected readonly draft = signal(EMPTY);
    protected readonly errors = signal<ReturnType<typeof cardErrors>>({});
    protected readonly pending = signal(false);

    protected toggle(next: boolean) {
        this.open.set(next);
        if (next) {
            this.draft.set({ ...EMPTY, holder: this.card().holder });
            this.errors.set({});
        }
    }

    protected change(key: keyof CardDraft, value: string) {
        this.draft.update((all) => ({ ...all, [key]: value }));
        this.errors.update(({ [key]: _cleared, ...rest }) => rest);
    }

    protected async save(event: Event) {
        event.preventDefault();
        if (this.pending()) return;
        const form = event.currentTarget as HTMLFormElement;
        const draft = this.draft();
        const found = cardErrors(draft);
        this.errors.set(found);
        const first = FIELDS.find(({ key }) => found[key]);
        if (first) {
            form.querySelector<HTMLElement>(`[name="${first.key}"]`)?.focus();
            return;
        }
        this.pending.set(true);
        await savePaymentMethod(draft);
        this.pending.set(false);
        this.card.set({
            holder: draft.holder.trim(),
            brand: draft.number.trim().startsWith("5") ? "Mastercard" : "Visa",
            last4: draft.number.replace(/\s/g, "").slice(-4),
            expiry: draft.expiry.trim(),
        });
        this.open.set(false);
        this.toasts.add({
            title: "Payment method updated",
            description: "The next invoice is charged to the new card.",
            data: { icon: LucideCircleCheck, palette: "palette-green" },
        });
    }
}
