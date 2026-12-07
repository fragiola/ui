import { Component, signal } from "@angular/core";
import { CHECKBOX } from "#/components/ui/checkbox";
import { CheckboxGroup } from "#/components/ui/checkbox-group";
import { FIELD } from "#/components/ui/field";

const PERMISSIONS = [
    { value: "read", label: "Read issues" },
    { value: "write", label: "Write issues" },
    { value: "admin", label: "Manage the project" },
];

// A role's permissions in the default look: a CheckboxGroup whose value is
// the list of checked permissions, and a parent checkbox (`parent`, with
// the group's `allValues`) that checks or clears them all and shows the
// mixed dash while only some are checked. Then the disabled group.
@Component({
    selector: "example-checkbox-group",
    imports: [CHECKBOX, CheckboxGroup, FIELD],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
            <div fuiCheckboxGroup aria-labelledby="permissions-label" [(value)]="value" [allValues]="allValues" class="max-w-sm">
                <div fuiFieldChoiceRoot>
                    <button fuiCheckboxRoot id="permissions-all" parent>
                        <span fuiCheckboxIndicator></span>
                    </button>
                    <label fuiFieldLabel id="permissions-label" for="permissions-all">Editor permissions</label>
                </div>
                <div class="flex flex-col gap-2 ps-7">
                    @for (permission of permissions; track permission.value) {
                        <div fuiFieldChoiceRoot>
                            <button fuiCheckboxRoot [id]="'permission-' + permission.value" [value]="permission.value">
                                <span fuiCheckboxIndicator></span>
                            </button>
                            <label fuiFieldLabel [for]="'permission-' + permission.value">{{ permission.label }}</label>
                        </div>
                    }
                </div>
            </div>
            <p class="text-sm text-palette-accent/85">Granted: {{ value().length ? value().join(", ") : "nothing" }}</p>

            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">states</span>
                <div fuiCheckboxGroup aria-label="Notifications, disabled" [defaultValue]="['email']" disabled>
                    <div fuiFieldChoiceRoot>
                        <button fuiCheckboxRoot id="notify-email" value="email">
                            <span fuiCheckboxIndicator></span>
                        </button>
                        <label fuiFieldLabel for="notify-email">Email</label>
                    </div>
                    <div fuiFieldChoiceRoot>
                        <button fuiCheckboxRoot id="notify-sms" value="sms">
                            <span fuiCheckboxIndicator></span>
                        </button>
                        <label fuiFieldLabel for="notify-sms">SMS</label>
                    </div>
                </div>
            </div>
        </div>
    `,
})
export default class CheckboxGroupExample {
    protected readonly permissions = PERMISSIONS;
    protected readonly allValues = PERMISSIONS.map(
        (permission) => permission.value,
    );
    protected readonly value = signal<string[]>(["read"]);
}
