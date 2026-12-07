import {
    ApplicationRef,
    Component,
    DestroyRef,
    type ElementRef,
    inject,
    input,
    output,
    signal,
    viewChild,
} from "@angular/core";
import { CLICKABLE } from "#/atoms/clickable";
import { CODE_LENGTH, verifyCode } from "#/blocks/authentication-04/data";
import { FIELD } from "#/ui/field";
import { Form } from "#/ui/form";
import { OTP_FIELD } from "#/ui/otp-field";
import { Spinner } from "#/ui/spinner";

const SLOTS = Array.from({ length: CODE_LENGTH }, (_, index) => index);
const HALF = Math.ceil(CODE_LENGTH / 2);

// The code: six digit slots in two groups. Typing moves to the next slot
// and a pasted code fills them all; the form submits itself when the code
// is whole, and the button submits it too (with a message when a digit is
// missing). A valid code waits on `verifyCode` and emits `verified` (React's
// `onVerified`). Recreate it (a new `track` key) to clear the code. A
// component that renders the form (`contents`).
@Component({
    selector: "[fuiVerifyForm]",
    imports: [CLICKABLE, FIELD, Form, OTP_FIELD, Spinner],
    host: { class: "contents" },
    template: `
        <form fuiForm novalidate [attr.aria-labelledby]="labelledBy()" (submit)="submit($event)">
            <div fuiFieldRoot [invalid]="!!error()" [class]="field">
                <label fuiFieldLabel>Verification code</label>
                <div
                    #otp
                    fuiOTPFieldRoot
                    [length]="length"
                    name="code"
                    [value]="code()"
                    [disabled]="pending()"
                    (valueChange)="change($event)"
                    (valueComplete)="verify($event.value)"
                >
                    @for (slot of slots; track slot) {
                        @if (slot === half) {
                            <div fuiOTPFieldSeparator></div>
                        }
                        <input fuiOTPFieldInput [attr.aria-label]="'Digit ' + (slot + 1) + ' of ' + length" />
                    }
                </div>
                @if (error()) {
                    <span *fuiFieldError="true" [class]="centered">{{ error() }}</span>
                }
            </div>
            <button fuiClickableButton type="submit" [class]="submitButton" [disabled]="pending()">@if (pending()) {<svg fuiSpinner aria-hidden="true"></svg>}{{ pending() ? "Verifying…" : "Verify email" }}</button>
        </form>
    `,
})
export class VerifyForm {
    readonly labelledBy = input.required<string>();
    readonly verified = output();

    // Rendered at once, as React renders a discrete event's update: the
    // errors are on the page, and the focus can move, when the handler
    // returns.
    private readonly app = inject(ApplicationRef);
    private readonly slotsRoot =
        viewChild.required<ElementRef<HTMLElement>>("otp");
    // A request that answers after the form is gone (the address changed
    // meanwhile) is ignored: that code was for the old address.
    private mounted = true;
    protected readonly slots = SLOTS;
    protected readonly half = HALF;
    protected readonly length = CODE_LENGTH;
    protected readonly code = signal("");
    protected readonly error = signal<string | undefined>(undefined);
    protected readonly pending = signal(false);
    protected readonly field = "items-center";
    protected readonly centered = "text-center";
    protected readonly submitButton = "palette-neutral w-full";

    constructor() {
        inject(DestroyRef).onDestroy(() => {
            this.mounted = false;
        });
    }

    protected change(value: string): void {
        this.code.set(value);
        this.error.set(undefined);
    }

    protected submit(event: SubmitEvent): void {
        event.preventDefault();
        this.verify(this.code());
    }

    protected async verify(value: string): Promise<void> {
        if (this.pending()) return;
        if (value.length < CODE_LENGTH) {
            this.error.set(`Enter all ${CODE_LENGTH} digits of the code.`);
            this.app.tick();
            this.slotsRoot()
                .nativeElement.querySelectorAll("input")
                [value.length]?.focus();
            return;
        }
        this.pending.set(true);
        await verifyCode(value);
        if (!this.mounted) return;
        this.pending.set(false);
        this.verified.emit();
    }
}
