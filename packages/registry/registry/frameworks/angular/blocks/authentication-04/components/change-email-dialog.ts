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
import { validateEmail } from "#/blocks/authentication-04/data";
import { DIALOG } from "#/ui/dialog";
import { FIELD } from "#/ui/field";
import { Form } from "#/ui/form";

// A wrong address is fixed where the code is asked for: a dialog with the
// email field, checked on save. Saving emits the new address (`change`,
// React's `onChange`) and closes; the dialog gives the focus back to its
// trigger. A component that renders the dialog (`contents`).
@Component({
    selector: "[fuiChangeEmailDialog]",
    imports: [CLICKABLE, DIALOG, FIELD, Form, Input],
    host: { class: "contents" },
    template: `
        <ng-container fuiDialogRoot [open]="open()" (openChange)="openChange($event)">
            <button fuiDialogTrigger fuiClickableButton variant="outline" size="sm">Change email</button>
            <ng-template fuiDialogPortal>
                <div fuiDialogBackdrop></div>
                <div fuiDialogContent>
                    <form fuiForm novalidate [class]="form" (submit)="save($event)">
                        <div fuiDialogHeader>
                            <h2 fuiDialogTitle>Change email</h2>
                            <p fuiDialogDescription>We will send a new code to this address.</p>
                        </div>
                        <div fuiDialogBody>
                            <div fuiFieldRoot [invalid]="!!error()">
                                <label fuiFieldLabel>Email</label>
                                <div fuiFieldRow>
                                    <div fuiFieldBody>
                                        <input
                                            fuiInput
                                            type="email"
                                            name="email"
                                            autocomplete="email"
                                            [value]="value()"
                                            (valueChange)="edit($event)"
                                        />
                                    </div>
                                </div>
                                @if (error()) {
                                    <span *fuiFieldError="true">{{ error() }}</span>
                                }
                            </div>
                        </div>
                        <div fuiDialogFooter>
                            <button fuiDialogClose variant="outline" size="md">Cancel</button>
                            <button fuiClickableButton type="submit" [class]="primary">Send code</button>
                        </div>
                    </form>
                </div>
            </ng-template>
        </ng-container>
    `,
})
export class ChangeEmailDialog {
    readonly email = input.required<string>();
    readonly change = output<string>();
    // Rendered at once, as React renders a discrete event's update: the
    // errors are on the page, and the focus can move, when the handler
    // returns.
    private readonly app = inject(ApplicationRef);
    protected readonly open = signal(false);
    protected readonly value = signal("");
    protected readonly error = signal<string | undefined>(undefined);
    protected readonly form = "contents";
    protected readonly primary = "palette-neutral";

    protected openChange(next: boolean): void {
        this.open.set(next);
        if (next) {
            this.value.set(this.email());
            this.error.set(undefined);
        }
    }

    protected edit(value: string): void {
        this.value.set(value);
        this.error.set(undefined);
    }

    protected save(event: SubmitEvent): void {
        event.preventDefault();
        const next = this.value().trim();
        const found = validateEmail(next);
        this.error.set(found);
        this.app.tick();
        if (found) {
            (event.currentTarget as HTMLFormElement)
                .querySelector("input")
                ?.focus();
            return;
        }
        this.change.emit(next);
        this.open.set(false);
    }
}
