import { Component } from "@angular/core";
import { CLICKABLE } from "#/components/atoms/clickable";
import { Input } from "#/components/atoms/fields";
import { FIELD } from "#/components/ui/field";
import { PASSWORD_INPUT } from "#/components/ui/password-input";

// A sign-in form in the default look. The password's trigger shows and
// hides it; its name, "Show password", is the example's (a toggle button
// keeps one name, its pressed state says the rest). The control is only
// its middle: the PasswordInput root sits in the field's row. The label
// points at the input's `id`. Then the disabled state.
@Component({
    selector: "example-password-input",
    imports: [CLICKABLE, FIELD, Input, PASSWORD_INPUT],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
            <form class="flex max-w-sm flex-col gap-4" (submit)="$event.preventDefault()">
                <div fuiFieldRoot>
                    <label fuiFieldLabel>Email</label>
                    <div fuiFieldRow>
                        <div fuiFieldBody>
                            <input fuiInput type="email" defaultValue="ada&#64;example.com" />
                        </div>
                    </div>
                </div>
                <div fuiFieldRoot>
                    <label fuiFieldLabel for="sign-in-password">Password</label>
                    <div fuiFieldRow>
                        <div fuiPasswordInputRoot id="sign-in-password" name="password" defaultValue="correct horse">
                            <input fuiPasswordInputInput autocomplete="current-password" />
                            <button fuiPasswordInputVisibilityTrigger aria-label="Show password"></button>
                        </div>
                    </div>
                    <p fuiFieldDescription>At least 12 characters.</p>
                </div>
                <button fuiClickableButton type="submit" class="palette-neutral self-start">Sign in</button>
            </form>

            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">states</span>
                <div fuiFieldRow class="max-w-sm opacity-50">
                    <div fuiPasswordInputRoot defaultValue="locked" disabled>
                        <input fuiPasswordInputInput aria-label="Password, disabled" />
                        <button fuiPasswordInputVisibilityTrigger aria-label="Show password"></button>
                    </div>
                </div>
            </div>
        </div>
    `,
})
export default class PasswordInputExample {}
