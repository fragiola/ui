import { Component, computed, input, output } from "@angular/core";
import { LucideMousePointerClick, LucideTrash2 } from "@lucide/angular";
import { CLICKABLE } from "#/atoms/clickable";
import { Input, Textarea } from "#/atoms/fields";
import { FIELD_KINDS, type FormField } from "#/blocks/builder-02/data";
import { EMPTY } from "#/ui/empty";
import { FIELD } from "#/ui/field";
import { SWITCH } from "#/ui/switch";

/** Each panel's ids apart from another's (React's useId). */
let panels = 0;

// The selected field's properties: its label, a placeholder for the text
// kinds, whether it is required, and the options of a dropdown or a radio
// group (one per line). Each change is the field's at once: the canvas,
// the preview and the schema follow. React's `onChange` is the
// `(fieldChange)` output (a `(change)` output would also hear the native
// change events its inputs bubble), its `onRemove` `(remove)`. The host is
// the `<aside>` (`<aside fuiFieldProperties>`).
@Component({
    selector: "[fuiFieldProperties]",
    imports: [
        CLICKABLE,
        EMPTY,
        FIELD,
        Input,
        LucideMousePointerClick,
        LucideTrash2,
        SWITCH,
        Textarea,
    ],
    host: {
        class: "flex flex-col gap-4 p-4",
        "[attr.aria-labelledby]": "titleId",
    },
    template: `
        <h2 [id]="titleId" [class]="title">{{ heading() }}</h2>
        @if (field(); as field) {
            <div fuiFieldRoot>
                <label fuiFieldLabel>Label</label>
                <div fuiFieldRow>
                    <div fuiFieldBody>
                        <input fuiInput [value]="field.label" (valueChange)="set(field, { label: $event })" />
                    </div>
                </div>
            </div>
            @if (kinds[field.kind].placeholder) {
                <div fuiFieldRoot>
                    <label fuiFieldLabel>Placeholder</label>
                    <div fuiFieldRow>
                        <div fuiFieldBody>
                            <input fuiInput [value]="field.placeholder" (valueChange)="set(field, { placeholder: $event })" />
                        </div>
                    </div>
                </div>
            }
            @if (kinds[field.kind].options) {
                <div fuiFieldRoot>
                    <label fuiFieldLabel>Options</label>
                    <div fuiFieldRow>
                        <div fuiFieldBody>
                            <textarea fuiTextarea rows="4" [value]="field.options.join('\\n')" (valueChange)="set(field, { options: $event.split('\\n') })"></textarea>
                        </div>
                    </div>
                    <p fuiFieldDescription>One per line.</p>
                </div>
            }
            <div fuiFieldChoiceRoot>
                <button fuiSwitchRoot [id]="requiredId" [checked]="field.required" (checkedChange)="set(field, { required: $event })">
                    <span fuiSwitchThumb></span>
                </button>
                <label fuiFieldLabel [for]="requiredId">Required</label>
            </div>
            <button fuiClickableButton variant="outline" size="sm" [class]="removeButton" (click)="remove.emit(field.id)">
                <svg lucideTrash2 aria-hidden="true"></svg>
                Remove field
            </button>
        } @else {
            <div fuiEmptyRoot>
                <div fuiEmptyHeader>
                    <span fuiEmptyIcon><svg lucideMousePointerClick aria-hidden="true"></svg></span>
                    <h3 fuiEmptyTitle>No field selected</h3>
                    <p fuiEmptyDescription>Press a field's edit button to change its label, whether it is required and its options.</p>
                </div>
            </div>
        }
    `,
})
export class FieldProperties {
    readonly field = input.required<FormField | undefined>();
    readonly fieldChange = output<FormField>();
    readonly remove = output<string>();
    readonly #id = `builder-02-properties-${++panels}`;
    protected readonly requiredId = this.#id;
    protected readonly titleId = `${this.#id}-title`;
    protected readonly kinds = FIELD_KINDS;
    protected readonly title = "text-sm font-medium";
    protected readonly removeButton = "palette-danger self-start";
    protected readonly heading = computed(() => {
        const field = this.field();
        return field
            ? `${FIELD_KINDS[field.kind].title} properties`
            : "Properties";
    });

    protected set(field: FormField, patch: Partial<FormField>): void {
        this.fieldChange.emit({ ...field, ...patch });
    }
}
