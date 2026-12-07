import { Component, signal } from "@angular/core";
import { CLICKABLE } from "#/components/atoms/clickable";
import { Input } from "#/components/atoms/fields";
import { FIELD } from "#/components/ui/field";
import { Form } from "#/components/ui/form";

type Errors = Record<string, string | string[]>;

// Pretend server: the username is taken, whatever is typed.
async function createAccount(data: FormData): Promise<Errors> {
    await new Promise((resolve) => setTimeout(resolve, 300));
    return data.get("username") ? { username: "This username is taken." } : {};
}

// A sign-up form in the default look. The browser checks the email
// (`required`, `type="email"`) and the Field shows its own error; the
// server's answer goes to the Form's `errors`, keyed by each Field's
// `name`, and the Field shows it until its value changes. An invalid Field
// turns red by inheritance (`palette-danger`), nothing else: the box, the
// text and the field's error.
@Component({
    selector: "example-form",
    imports: [CLICKABLE, FIELD, Form, Input],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
            <form fuiForm class="max-w-sm" [errors]="errors()" (submit)="submit($event)">
                <div fuiFieldRoot name="email">
                    <label fuiFieldLabel>Email</label>
                    <div fuiFieldRow>
                        <div fuiFieldBody>
                            <input fuiInput type="email" required defaultValue="ada&#64;example.com" />
                        </div>
                    </div>
                    <span *fuiFieldError></span>
                </div>
                <div fuiFieldRoot name="username">
                    <label fuiFieldLabel>Username</label>
                    <div fuiFieldRow>
                        <div fuiFieldBody>
                            <input fuiInput required defaultValue="ada" />
                        </div>
                    </div>
                    <p fuiFieldDescription>Shown on your profile.</p>
                    <span *fuiFieldError></span>
                </div>
                <button fuiClickableButton type="submit" class="palette-neutral self-start" [disabled]="pending()">
                    {{ pending() ? "Creating…" : "Create account" }}
                </button>
            </form>
        </div>
    `,
})
export default class FormExample {
    protected readonly errors = signal<Errors>({});
    protected readonly pending = signal(false);

    protected async submit(event: SubmitEvent): Promise<void> {
        event.preventDefault();
        this.pending.set(true);
        this.errors.set(
            await createAccount(
                new FormData(event.currentTarget as HTMLFormElement),
            ),
        );
        this.pending.set(false);
    }
}
