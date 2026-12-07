import {
    ApplicationRef,
    Component,
    inject,
    input,
    output,
    signal,
} from "@angular/core";
import { LucideMailCheck } from "@lucide/angular";
import { CLICKABLE } from "#/atoms/clickable";
import { StepTitle } from "#/blocks/authentication-05/components/step-title";
import {
    type NewPasswordErrors,
    PASSWORD_HINT,
    resetPassword,
    validateNewPassword,
} from "#/blocks/authentication-05/data";
import { ALERT } from "#/ui/alert";
import { CARD } from "#/ui/card";
import { FIELD } from "#/ui/field";
import { Form } from "#/ui/form";
import { PASSWORD_INPUT } from "#/ui/password-input";
import { Spinner } from "#/ui/spinner";

let next = 0;

// Step two, what the emailed link opens: the new password and the same
// again. Checked on submit (the rule, then the match); a valid pair waits
// on `resetPassword` and emits `done`. `back` sends another link (React's
// `onDone` and `onBack`).
@Component({
    selector: "[fuiNewPasswordStep]",
    imports: [
        ALERT,
        CARD,
        CLICKABLE,
        FIELD,
        Form,
        LucideMailCheck,
        PASSWORD_INPUT,
        Spinner,
        StepTitle,
    ],
    host: { class: "contents" },
    template: `
        <div fuiCardHeader>
            <div fuiStepTitle [id]="titleId" focus>Set a new password</div>
            <p fuiCardDescription>Choose a password you have not used here before.</p>
        </div>
        <div fuiCardContent [class]="content">
            <div fuiAlertRoot>
                <span fuiAlertIcon [class]="sent"><svg lucideMailCheck></svg></span>
                <div fuiAlertTitle>Reset link sent</div>
                <div fuiAlertDescription>We sent it to {{ email() }}. In your app, this step opens from that link.</div>
            </div>
            <form fuiForm novalidate [attr.aria-labelledby]="titleId" (submit)="submit($event)">
                <div fuiFieldRoot [invalid]="!!errors().password">
                    <label fuiFieldLabel [for]="ids.password">New password</label>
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
                                [attr.aria-describedby]="described('password', errors().password ? undefined : hintId)"
                            />
                            <button fuiPasswordInputVisibilityTrigger aria-label="Show password"></button>
                        </div>
                    </div>
                    @if (errors().password) {
                        <span *fuiFieldError="true; id: errorIds.password">{{ errors().password }}</span>
                    } @else {
                        <p fuiFieldDescription [id]="hintId">{{ hint }}</p>
                    }
                </div>
                <div fuiFieldRoot [invalid]="!!errors().confirm">
                    <label fuiFieldLabel [for]="ids.confirm">Confirm password</label>
                    <div fuiFieldRow>
                        <div
                            fuiPasswordInputRoot
                            [id]="ids.confirm"
                            name="confirm"
                            [value]="values().confirm"
                            (valueChange)="change('confirm', $event)"
                        >
                            <input
                                fuiPasswordInputInput
                                autocomplete="new-password"
                                [attr.aria-invalid]="errors().confirm ? true : null"
                                [attr.aria-describedby]="described('confirm')"
                            />
                            <button fuiPasswordInputVisibilityTrigger aria-label="Show password"></button>
                        </div>
                    </div>
                    @if (errors().confirm) {
                        <span *fuiFieldError="true; id: errorIds.confirm">{{ errors().confirm }}</span>
                    }
                </div>
                <button fuiClickableButton type="submit" [class]="submitButton" [disabled]="pending()">@if (pending()) {<svg fuiSpinner aria-hidden="true"></svg>}{{ pending() ? "Saving…" : "Reset password" }}</button>
            </form>
        </div>
        <div fuiCardFooter [class]="footer">
            <button fuiClickableButton variant="ghost" size="sm" [disabled]="pending()" (click)="back.emit()">Use another email</button>
        </div>
    `,
})
export class NewPasswordStep {
    readonly email = input.required<string>();
    readonly back = output();
    readonly done = output();

    // Rendered at once, as React renders a discrete event's update: the
    // errors are on the page, and the focus can move, when the handler
    // returns.
    private readonly app = inject(ApplicationRef);
    private readonly id = next++;
    protected readonly titleId = `authentication-05-set-${this.id}`;
    protected readonly ids = {
        password: `authentication-05-password-${this.id}`,
        confirm: `authentication-05-confirm-${this.id}`,
    };
    protected readonly hintId = `authentication-05-hint-${this.id}`;
    protected readonly errorIds = {
        password: `authentication-05-password-error-${this.id}`,
        confirm: `authentication-05-confirm-error-${this.id}`,
    };
    protected readonly hint = PASSWORD_HINT;
    protected readonly values = signal({ password: "", confirm: "" });
    protected readonly errors = signal<NewPasswordErrors>({});
    protected readonly pending = signal(false);
    protected readonly content = "flex flex-col gap-6";
    protected readonly sent = "palette-green";
    protected readonly submitButton = "palette-neutral w-full";
    protected readonly footer = "justify-center";

    protected change(key: keyof NewPasswordErrors, value: string): void {
        this.values.update((current) => ({ ...current, [key]: value }));
        this.errors.update((current) => ({ ...current, [key]: undefined }));
    }

    protected described(
        key: keyof NewPasswordErrors,
        extra?: string,
    ): string | null {
        return (
            [extra, this.errors()[key] ? this.errorIds[key] : undefined]
                .filter(Boolean)
                .join(" ") || null
        );
    }

    protected async submit(event: SubmitEvent): Promise<void> {
        event.preventDefault();
        const { password, confirm } = this.values();
        const found = validateNewPassword(password, confirm);
        this.errors.set(found);
        this.app.tick();
        if (found.password || found.confirm) {
            document
                .getElementById(
                    found.password ? this.ids.password : this.ids.confirm,
                )
                ?.focus();
            return;
        }
        this.pending.set(true);
        await resetPassword(password);
        this.pending.set(false);
        this.done.emit();
    }
}
