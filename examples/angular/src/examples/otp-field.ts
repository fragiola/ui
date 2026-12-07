import { Component, signal } from "@angular/core";
import { FIELD } from "#/components/ui/field";
import { OTP_FIELD } from "#/components/ui/otp-field";

const SLOTS = [0, 1, 2, 3, 4, 5];

// A sign-in's second step in the default look: six digit slots in two
// groups of three. Typing moves to the next slot, Backspace back, and a
// pasted code fills them all; letters are refused (`validationType`
// numeric, the default). Each slot is named by its position. When the code
// is whole, `(valueComplete)` checks it. Then the disabled state.
@Component({
    selector: "example-otp-field",
    imports: [FIELD, OTP_FIELD],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
            <div fuiFieldRoot class="w-fit">
                <label fuiFieldLabel>Verification code</label>
                <div
                    fuiOTPFieldRoot
                    [length]="6"
                    name="code"
                    (valueChange)="status.set('Enter the 6-digit code we sent.')"
                    (valueComplete)="status.set('Checking ' + $event.value + '…')"
                >
                    @for (slot of slots.slice(0, 3); track slot) {
                        <input fuiOTPFieldInput [attr.aria-label]="'Digit ' + (slot + 1) + ' of 6'" />
                    }
                    <div fuiOTPFieldSeparator></div>
                    @for (slot of slots.slice(3); track slot) {
                        <input fuiOTPFieldInput [attr.aria-label]="'Digit ' + (slot + 1) + ' of 6'" />
                    }
                </div>
                <p fuiFieldDescription>{{ status() }}</p>
            </div>

            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">states</span>
                <div fuiOTPFieldRoot [length]="4" defaultValue="2048" disabled>
                    @for (slot of slots.slice(0, 4); track slot) {
                        <input fuiOTPFieldInput [attr.aria-label]="'PIN digit ' + (slot + 1) + ' of 4'" />
                    }
                </div>
            </div>
        </div>
    `,
})
export default class OTPFieldExample {
    protected readonly slots = SLOTS;
    protected readonly status = signal("Enter the 6-digit code we sent.");
}
