import {
    ApplicationRef,
    Component,
    inject,
    input,
    output,
    signal,
} from "@angular/core";
import { CLICKABLE } from "#/atoms/clickable";
import { Input } from "#/atoms/fields";
import { TEXT } from "#/atoms/text";
import { PasswordRules } from "#/blocks/authentication-03/components/password-rules";
import { ProviderButtons } from "#/blocks/authentication-03/components/provider-buttons";
import {
    createAccount,
    type SignUpErrors,
    type SignUpValues,
    validateSignUp,
} from "#/blocks/authentication-03/data";
import { CHECKBOX } from "#/ui/checkbox";
import { FIELD } from "#/ui/field";
import { Form } from "#/ui/form";
import { Link } from "#/ui/link";
import { PASSWORD_INPUT } from "#/ui/password-input";
import { Spinner } from "#/ui/spinner";
import { injectToastManager, type ToastData } from "#/ui/toast";

const ORDER: (keyof SignUpValues)[] = ["name", "email", "password", "terms"];

let next = 0;

// The form: name, email, a password whose rules are checked as it is typed,
// the terms, then the other ways in. On submit it checks every field (in
// its own words: novalidate), shows each error under its field and moves
// the focus to the first one; a valid submit waits on `createAccount` and
// emits the address (`created`, React's `onCreated`).
@Component({
    selector: "[fuiSignUpForm]",
    imports: [
        CHECKBOX,
        CLICKABLE,
        FIELD,
        Form,
        Input,
        Link,
        PASSWORD_INPUT,
        PasswordRules,
        ProviderButtons,
        Spinner,
        TEXT,
    ],
    host: { class: "flex flex-col gap-6" },
    template: `
        <form fuiForm novalidate [attr.aria-labelledby]="labelledBy()" (submit)="submit($event)">
            <div fuiFieldRoot [invalid]="!!errors().name">
                <label fuiFieldLabel>Name</label>
                <div fuiFieldRow>
                    <div fuiFieldBody>
                        <input
                            fuiInput
                            [id]="ids.name"
                            name="name"
                            autocomplete="name"
                            [value]="values().name"
                            (valueChange)="change('name', $event)"
                        />
                    </div>
                </div>
                @if (errors().name) {
                    <span *fuiFieldError="true">{{ errors().name }}</span>
                }
            </div>
            <div fuiFieldRoot [invalid]="!!errors().email">
                <label fuiFieldLabel>Email</label>
                <div fuiFieldRow>
                    <div fuiFieldBody>
                        <input
                            fuiInput
                            [id]="ids.email"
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
                <label fuiFieldLabel [for]="ids.password">Password</label>
                <div fuiFieldRow>
                    <div
                        fuiPasswordInputRoot
                        [id]="ids.password"
                        name="password"
                        [value]="values().password"
                        (valueChange)="change('password', $event)"
                    >
                        <input
                            fuiPasswordInputInput
                            autocomplete="new-password"
                            [attr.aria-invalid]="errors().password ? true : null"
                            [attr.aria-describedby]="errors().password ? rulesId + ' ' + passwordErrorId : rulesId"
                        />
                        <button fuiPasswordInputVisibilityTrigger aria-label="Show password"></button>
                    </div>
                </div>
                <ul fuiPasswordRules [id]="rulesId" [password]="values().password"></ul>
                @if (errors().password) {
                    <span *fuiFieldError="true; id: passwordErrorId">{{ errors().password }}</span>
                }
            </div>
            <div [class]="terms">
                <div fuiFieldChoiceRoot [invalid]="!!errors().terms">
                    <button
                        fuiCheckboxRoot
                        [id]="ids.terms"
                        name="terms"
                        [checked]="values().terms"
                        (checkedChange)="change('terms', $event)"
                        [attr.aria-describedby]="errors().terms ? termsErrorId : null"
                    >
                        <span fuiCheckboxIndicator></span>
                    </button>
                    <div [class]="termsLabel">
                        <label fuiFieldLabel [for]="ids.terms">I accept the terms of service</label>
                        <a fuiLink href="#terms" [class]="termsLink">Read the terms</a>
                    </div>
                </div>
                @if (errors().terms) {
                    <span fuiTextError [id]="termsErrorId">{{ errors().terms }}</span>
                }
            </div>
            <button fuiClickableButton type="submit" [class]="submitButton" [disabled]="pending()">@if (pending()) {<svg fuiSpinner aria-hidden="true"></svg>}{{ pending() ? "Creating account…" : "Create account" }}</button>
        </form>
        <div fuiProviderButtons (select)="select($event)"></div>
    `,
})
export class SignUpForm {
    readonly labelledBy = input.required<string>();
    readonly created = output<string>();

    // Rendered at once, as React renders a discrete event's update: the
    // errors are on the page, and the focus can move, when the handler
    // returns.
    private readonly app = inject(ApplicationRef);
    private readonly toasts = injectToastManager<ToastData>();
    private readonly id = next++;
    protected readonly ids: Record<keyof SignUpValues, string> = {
        name: `authentication-03-name-${this.id}`,
        email: `authentication-03-email-${this.id}`,
        password: `authentication-03-password-${this.id}`,
        terms: `authentication-03-terms-${this.id}`,
    };
    protected readonly rulesId = `authentication-03-rules-${this.id}`;
    protected readonly passwordErrorId =
        `authentication-03-password-error-${this.id}`;
    protected readonly termsErrorId =
        `authentication-03-terms-error-${this.id}`;
    protected readonly values = signal<SignUpValues>({
        name: "",
        email: "",
        password: "",
        terms: false,
    });
    protected readonly errors = signal<SignUpErrors>({});
    protected readonly pending = signal(false);
    protected readonly terms = "flex flex-col gap-1.5";
    protected readonly termsLabel = "flex flex-col gap-1";
    protected readonly termsLink = "w-fit text-sm";
    protected readonly submitButton = "palette-neutral w-full";

    protected change<K extends keyof SignUpValues>(
        key: K,
        value: SignUpValues[K],
    ): void {
        this.values.update((current) => ({ ...current, [key]: value }));
        this.errors.update((current) => ({ ...current, [key]: undefined }));
    }

    protected async submit(event: SubmitEvent): Promise<void> {
        event.preventDefault();
        const values = this.values();
        const found = validateSignUp(values);
        this.errors.set(found);
        this.app.tick();
        const first = ORDER.find((key) => found[key]);
        if (first) {
            document.getElementById(this.ids[first])?.focus();
            return;
        }
        this.pending.set(true);
        await createAccount(values);
        this.pending.set(false);
        this.created.emit(values.email.trim());
    }

    protected select(label: string): void {
        this.toasts.add({
            title: label,
            description: "Your app hands over to the provider here.",
        });
    }
}
