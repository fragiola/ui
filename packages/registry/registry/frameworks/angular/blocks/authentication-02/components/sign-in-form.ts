import {
    ApplicationRef,
    Component,
    inject,
    input,
    signal,
} from "@angular/core";
import { LucideCircleCheck } from "@lucide/angular";
import { CLICKABLE } from "#/atoms/clickable";
import { Input } from "#/atoms/fields";
import { ProviderButtons } from "#/blocks/authentication-02/components/provider-buttons";
import {
    type SignInErrors,
    type SignInValues,
    signIn,
    validateSignIn,
} from "#/blocks/authentication-02/data";
import { CHECKBOX } from "#/ui/checkbox";
import { FIELD } from "#/ui/field";
import { Form } from "#/ui/form";
import { Link } from "#/ui/link";
import { PASSWORD_INPUT } from "#/ui/password-input";
import { Spinner } from "#/ui/spinner";
import { injectToastManager, type ToastData } from "#/ui/toast";

// The form: email, password with its visibility toggle and the forgot link,
// remember me, then the other ways in. The form checks itself on submit
// (novalidate: the messages are the form's own, in its words), shows each
// error under its field (an invalid Field turns red by inheritance) and
// moves the focus to the first one. A valid submit waits on `signIn` and
// ends in a toast.

let next = 0;

@Component({
    selector: "[fuiSignInForm]",
    imports: [
        CHECKBOX,
        CLICKABLE,
        FIELD,
        Form,
        Input,
        Link,
        PASSWORD_INPUT,
        ProviderButtons,
        Spinner,
    ],
    host: { class: "flex flex-col gap-6" },
    template: `
        <form fuiForm novalidate [attr.aria-labelledby]="labelledBy()" (submit)="submit($event)">
            <div fuiFieldRoot [invalid]="!!errors().email">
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
                            [value]="values().email"
                            (valueChange)="change('email', $event)"
                        />
                    </div>
                </div>
                @if (errors().email) {
                    <span *fuiFieldError="true">{{ errors().email }}</span>
                }
            </div>
            <div fuiFieldRoot [invalid]="!!errors().password">
                <div [class]="labelRow">
                    <label fuiFieldLabel [for]="passwordId">Password</label>
                    <a fuiLink href="#reset-password" [class]="small">Forgot password?</a>
                </div>
                <div fuiFieldRow>
                    <div
                        fuiPasswordInputRoot
                        [id]="passwordId"
                        name="password"
                        [value]="values().password"
                        (valueChange)="change('password', $event)"
                    >
                        <input
                            fuiPasswordInputInput
                            autocomplete="current-password"
                            [attr.aria-invalid]="errors().password ? true : null"
                            [attr.aria-describedby]="errors().password ? passwordErrorId : null"
                        />
                        <button fuiPasswordInputVisibilityTrigger aria-label="Show password"></button>
                    </div>
                </div>
                @if (errors().password) {
                    <span *fuiFieldError="true; id: passwordErrorId">{{ errors().password }}</span>
                }
            </div>
            <div fuiFieldChoiceRoot>
                <button fuiCheckboxRoot [id]="rememberId" name="remember">
                    <span fuiCheckboxIndicator></span>
                </button>
                <label fuiFieldLabel [for]="rememberId">Remember me for 30 days</label>
            </div>
            <button fuiClickableButton type="submit" [class]="submitButton" [disabled]="pending()">@if (pending()) {<svg fuiSpinner aria-hidden="true"></svg>}{{ pending() ? "Signing in…" : "Sign in" }}</button>
        </form>
        <div fuiProviderButtons (select)="select($event)"></div>
    `,
})
export class SignInForm {
    readonly labelledBy = input.required<string>();

    // Rendered at once, as React renders a discrete event's update: the
    // errors are on the page, and the focus can move, when the handler
    // returns.
    private readonly app = inject(ApplicationRef);
    private readonly toasts = injectToastManager<ToastData>();
    protected readonly emailId = `authentication-02-email-${next}`;
    protected readonly passwordId = `authentication-02-password-${next}`;
    protected readonly passwordErrorId =
        `authentication-02-password-error-${next}`;
    protected readonly rememberId = `authentication-02-remember-${next++}`;
    protected readonly values = signal<SignInValues>({
        email: "",
        password: "",
    });
    protected readonly errors = signal<SignInErrors>({});
    protected readonly pending = signal(false);
    protected readonly labelRow =
        "flex flex-wrap items-center justify-between gap-x-4 gap-y-1";
    protected readonly small = "text-sm";
    protected readonly submitButton = "palette-neutral w-full";

    protected change(key: keyof SignInValues, value: string): void {
        this.values.update((current) => ({ ...current, [key]: value }));
        this.errors.update((current) => ({ ...current, [key]: undefined }));
    }

    protected async submit(event: SubmitEvent): Promise<void> {
        event.preventDefault();
        const values = this.values();
        const found = validateSignIn({ ...values, email: values.email.trim() });
        this.errors.set(found);
        this.app.tick();
        if (found.email || found.password) {
            document
                .getElementById(found.email ? this.emailId : this.passwordId)
                ?.focus();
            return;
        }
        this.pending.set(true);
        await signIn(values);
        this.pending.set(false);
        this.toasts.add({
            title: "Signed in",
            description: `Welcome back, ${values.email.trim()}.`,
            data: { icon: LucideCircleCheck, palette: "palette-green" },
        });
    }

    protected select(label: string): void {
        this.toasts.add({
            title: label,
            description: "Your app hands over to the provider here.",
        });
    }
}
