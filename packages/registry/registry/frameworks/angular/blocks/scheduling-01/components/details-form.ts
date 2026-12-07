import { Component, input, output, signal } from "@angular/core";
import { CLICKABLE } from "#/atoms/clickable";
import { Input, Textarea } from "#/atoms/fields";
import { TEXT } from "#/atoms/text";
import {
    bookMeeting,
    type Guest,
    guestErrors,
    type Slot,
} from "#/blocks/scheduling-01/data";
import { FIELD } from "#/ui/field";
import { Form } from "#/ui/form";
import { Spinner } from "#/ui/spinner";

const FIELDS = ["name", "email", "notes"] as const;

type Errors = ReturnType<typeof guestErrors>;

// The second stage: the guest's name, email and what they want to talk
// about. Confirm checks them, says what is wrong under each and moves the
// focus to the first; a valid booking waits on `bookMeeting` and emits
// `booked`. Back keeps what was typed and the slot. The host is the form
// (`<form fuiDetailsForm>`).
@Component({
    selector: "[fuiDetailsForm]",
    imports: [CLICKABLE, Input, Textarea, TEXT, FIELD, Spinner],
    hostDirectives: [Form],
    host: {
        novalidate: "",
        "aria-label": "Your details",
        "(submit)": "submit($event)",
    },
    template: `
        <h2 fuiTextHeading data-stage-heading="details" tabindex="-1" [class]="heading">Your details</h2>
        <div fuiFieldRoot [invalid]="!!errors().name">
            <label fuiFieldLabel>Name</label>
            <div fuiFieldRow>
                <div fuiFieldBody>
                    <input fuiInput name="name" autocomplete="name" [value]="guest().name" (valueChange)="change('name', $event)" />
                </div>
            </div>
            @if (errors().name; as error) {
                <span *fuiFieldError="true">{{ error }}</span>
            }
        </div>
        <div fuiFieldRoot [invalid]="!!errors().email">
            <label fuiFieldLabel>Email</label>
            <div fuiFieldRow>
                <div fuiFieldBody>
                    <input fuiInput name="email" type="email" autocomplete="email" [value]="guest().email" (valueChange)="change('email', $event)" />
                </div>
            </div>
            @if (errors().email; as error) {
                <span *fuiFieldError="true">{{ error }}</span>
            }
        </div>
        <div fuiFieldRoot [invalid]="!!errors().notes">
            <label fuiFieldLabel>What would you like to talk about?</label>
            <div fuiFieldRow>
                <div fuiFieldBody>
                    <textarea fuiTextarea name="notes" rows="3" [value]="guest().notes" (valueChange)="change('notes', $event)"></textarea>
                </div>
            </div>
            @if (errors().notes; as error) {
                <span *fuiFieldError="true">{{ error }}</span>
            } @else {
                <p fuiFieldDescription>Optional.</p>
            }
        </div>
        <div [class]="actions">
            <button fuiClickableButton variant="outline" [disabled]="pending()" (click)="back.emit()">Back</button>
            <button fuiClickableButton type="submit" [class]="primary" [disabled]="pending()">
                @if (pending()) {
                    <svg fuiSpinner aria-hidden="true"></svg>
                }
                {{ pending() ? "Booking…" : "Confirm booking" }}
            </button>
        </div>
    `,
})
export class DetailsForm {
    protected readonly heading = "outline-none";
    protected readonly actions = "flex flex-wrap justify-between gap-2";
    protected readonly primary = "palette-neutral";
    readonly guest = input.required<Guest>();
    readonly slot = input.required<Slot>();
    readonly guestChange = output<Guest>();
    readonly back = output<void>();
    readonly booked = output<void>();

    protected readonly errors = signal<Errors>({});
    protected readonly pending = signal(false);

    protected change(key: keyof Guest, value: string) {
        this.guestChange.emit({ ...this.guest(), [key]: value });
        this.errors.update(({ [key]: _cleared, ...rest }) => rest);
    }

    protected async submit(event: SubmitEvent) {
        event.preventDefault();
        if (this.pending()) return;
        const form = event.currentTarget as HTMLFormElement;
        const found = guestErrors(this.guest());
        this.errors.set(found);
        const first = FIELDS.find((key) => found[key]);
        if (first) {
            form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
            return;
        }
        this.pending.set(true);
        await bookMeeting(this.slot(), this.guest());
        this.pending.set(false);
        this.booked.emit();
    }
}
