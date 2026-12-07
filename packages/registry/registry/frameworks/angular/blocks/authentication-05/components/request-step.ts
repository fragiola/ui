import {
    ApplicationRef,
    booleanAttribute,
    Component,
    inject,
    input,
    output,
    signal,
} from "@angular/core";
import { CLICKABLE } from "#/atoms/clickable";
import { Input } from "#/atoms/fields";
import { StepTitle } from "#/blocks/authentication-05/components/step-title";
import { requestReset, validateEmail } from "#/blocks/authentication-05/data";
import { CARD } from "#/ui/card";
import { FIELD } from "#/ui/field";
import { Form } from "#/ui/form";
import { Link } from "#/ui/link";
import { Spinner } from "#/ui/spinner";

let next = 0;

// Step one: the email to send the reset link to. Checked on submit; a valid
// one waits on `requestReset` and emits the address (`sent`, React's
// `onSent`).
@Component({
    selector: "[fuiRequestStep]",
    imports: [CARD, CLICKABLE, FIELD, Form, Input, Link, Spinner, StepTitle],
    host: { class: "contents" },
    template: `
        <div fuiCardHeader>
            <div fuiStepTitle [id]="titleId" [focus]="focus()">Forgot your password?</div>
            <p fuiCardDescription>Enter your email and we will send you a link to reset it.</p>
        </div>
        <div fuiCardContent>
            <form fuiForm novalidate [attr.aria-labelledby]="titleId" (submit)="submit($event)">
                <div fuiFieldRoot [invalid]="!!error()">
                    <label fuiFieldLabel>Email</label>
                    <div fuiFieldRow>
                        <div fuiFieldBody>
                            <input
                                fuiInput
                                [id]="emailId"
                                type="email"
                                name="email"
                                autocomplete="email"
                                placeholder="you@example.com"
                                [value]="email()"
                                (valueChange)="edit($event)"
                            />
                        </div>
                    </div>
                    @if (error()) {
                        <span *fuiFieldError="true">{{ error() }}</span>
                    }
                </div>
                <button fuiClickableButton type="submit" [class]="submitButton" [disabled]="pending()">@if (pending()) {<svg fuiSpinner aria-hidden="true"></svg>}{{ pending() ? "Sending…" : "Send reset link" }}</button>
            </form>
        </div>
        <div fuiCardFooter [class]="footer">
            <a fuiLink href="#sign-in">Back to sign in</a>
        </div>
    `,
})
export class RequestStep {
    readonly focus = input(false, { transform: booleanAttribute });
    readonly sent = output<string>();
    // Rendered at once, as React renders a discrete event's update: the
    // errors are on the page, and the focus can move, when the handler
    // returns.
    private readonly app = inject(ApplicationRef);
    private readonly id = next++;
    protected readonly titleId = `authentication-05-request-${this.id}`;
    protected readonly emailId = `authentication-05-email-${this.id}`;
    protected readonly email = signal("");
    protected readonly error = signal<string | undefined>(undefined);
    protected readonly pending = signal(false);
    protected readonly submitButton = "palette-neutral w-full";
    protected readonly footer = "justify-center text-sm";

    protected edit(value: string): void {
        this.email.set(value);
        this.error.set(undefined);
    }

    protected async submit(event: SubmitEvent): Promise<void> {
        event.preventDefault();
        const value = this.email().trim();
        const found = validateEmail(value);
        this.error.set(found);
        this.app.tick();
        if (found) {
            document.getElementById(this.emailId)?.focus();
            return;
        }
        this.pending.set(true);
        await requestReset(value);
        this.pending.set(false);
        this.sent.emit(value);
    }
}
