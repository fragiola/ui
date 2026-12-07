import {
    Component,
    type ElementRef,
    input,
    signal,
    viewChild,
} from "@angular/core";
import { LucideCircleCheck } from "@lucide/angular";
import { CLICKABLE } from "#/atoms/clickable";
import { Input, Textarea } from "#/atoms/fields";
import { TEXT } from "#/atoms/text";
import {
    FORM_TITLE,
    type FormField,
    nameOf,
    submitForm,
} from "#/blocks/builder-02/data";
import { CHECKBOX } from "#/ui/checkbox";
import { DATE_PICKER } from "#/ui/date-picker";
import { FIELD } from "#/ui/field";
import { Form } from "#/ui/form";
import { RADIO, RadioGroup } from "#/ui/radio";
import { SELECT } from "#/ui/select";
import { Spinner } from "#/ui/spinner";
import { SWITCH } from "#/ui/switch";
import { injectToastManager, type ToastData } from "#/ui/toast";

type PlainDate = { year: number; month: number; day: number };
type Value = string | boolean | PlainDate | null;

/** Each preview's ids apart from another's (React's useId). */
let previews = 0;

// The form as a respondent sees it, rendered from the fields: each kind is
// its registry control, with its label, placeholder and options. Submit
// checks every required field, says what is missing under it and moves the
// focus to the first; a complete form waits on `submitForm` and ends in a
// toast. Remount it (`@for (k of [key()]; track k)`) to clear it. React's
// PreviewField is the `@if` chain inside each field's `<div>`. The host
// renders no box of its own (`<div fuiFormPreview>`, a `contents` host).
@Component({
    selector: "[fuiFormPreview]",
    imports: [
        CHECKBOX,
        CLICKABLE,
        DATE_PICKER,
        FIELD,
        Form,
        Input,
        RADIO,
        RadioGroup,
        SELECT,
        Spinner,
        SWITCH,
        TEXT,
        Textarea,
    ],
    host: { class: "contents" },
    template: `
        <form #form fuiForm novalidate [attr.aria-labelledby]="baseId + '-title'" [class]="formClass" (submit)="submit($event)">
            <h2 fuiTextHeading [id]="baseId + '-title'">{{ formTitle }}</h2>
            @if (fields().length === 0) {
                <p [class]="emptyClass">Add fields on the Build tab to see them here.</p>
            }
            @for (field of fields(); track field.id) {
                @let id = baseId + '-' + field.id;
                @let error = errors()[field.id];
                @let shown = (field.label || "Untitled field") + (field.required ? " *" : "");
                @let required = field.required || null;
                <div [attr.data-field]="field.id">
                    @if (field.kind === "checkbox" || field.kind === "switch") {
                        <div [class]="choiceColumn">
                            <div fuiFieldChoiceRoot [invalid]="!!error">
                                @if (field.kind === "checkbox") {
                                    <button
                                        fuiCheckboxRoot
                                        [attr.aria-required]="required"
                                        [id]="id"
                                        [checked]="values()[field.id] === true"
                                        (checkedChange)="set(field.id, $event)"
                                        [attr.aria-describedby]="error ? id + '-error' : null"
                                    >
                                        <span fuiCheckboxIndicator></span>
                                    </button>
                                } @else {
                                    <button
                                        fuiSwitchRoot
                                        [attr.aria-required]="required"
                                        [id]="id"
                                        [checked]="values()[field.id] === true"
                                        (checkedChange)="set(field.id, $event)"
                                        [attr.aria-describedby]="error ? id + '-error' : null"
                                    >
                                        <span fuiSwitchThumb></span>
                                    </button>
                                }
                                <label fuiFieldLabel [for]="id">{{ shown }}</label>
                            </div>
                            @if (error) {
                                <span fuiTextError [id]="id + '-error'">{{ error }}</span>
                            }
                        </div>
                    } @else if (field.kind === "radios") {
                        <div fuiFieldRoot [invalid]="!!error">
                            <label fuiFieldLabel [id]="id + '-label'">{{ shown }}</label>
                            <div
                                fuiRadioGroup
                                [attr.aria-required]="required"
                                [attr.aria-labelledby]="id + '-label'"
                                [value]="textOf(field) || null"
                                (valueChange)="set(field.id, asText($event))"
                            >
                                @for (option of optionsOf(field); track option; let index = $index) {
                                    <div fuiFieldChoiceRoot>
                                        <button fuiRadioRoot [value]="option" [id]="id + '-' + index">
                                            <span fuiRadioIndicator></span>
                                        </button>
                                        <label fuiFieldLabel [for]="id + '-' + index">{{ option }}</label>
                                    </div>
                                }
                            </div>
                            @if (error) {
                                <span *fuiFieldError="true">{{ error }}</span>
                            }
                        </div>
                    } @else if (field.kind === "dropdown") {
                        <div fuiFieldRoot [invalid]="!!error">
                            <label fuiFieldLabel>{{ shown }}</label>
                            <ng-container
                                fuiSelectRoot
                                [items]="itemsOf(field)"
                                [value]="textOf(field) || null"
                                (valueChange)="set(field.id, $event ? asText($event) : '')"
                            >
                                <button fuiSelectTrigger [attr.aria-required]="required">
                                    <span fuiSelectValue placeholder="Select an option"></span>
                                </button>
                                <ng-template fuiSelectContent>
                                    @for (option of optionsOf(field); track option) {
                                        <div fuiSelectItem [value]="option">{{ option }}</div>
                                    }
                                </ng-template>
                            </ng-container>
                            @if (error) {
                                <span *fuiFieldError="true">{{ error }}</span>
                            }
                        </div>
                    } @else if (field.kind === "date") {
                        <div fuiFieldRoot [invalid]="!!error">
                            <label fuiFieldLabel [id]="id + '-label'">{{ shown }}</label>
                            <div
                                fuiDatePickerTemplateSimple
                                [id]="id"
                                [aria-labelledby]="id + '-label ' + id"
                                [value]="dateOf(field)"
                                (valueChange)="set(field.id, $event)"
                            ></div>
                            @if (error) {
                                <span *fuiFieldError="true">{{ error }}</span>
                            }
                        </div>
                    } @else {
                        <div fuiFieldRoot [invalid]="!!error">
                            <label fuiFieldLabel>{{ shown }}</label>
                            <div fuiFieldRow>
                                <div fuiFieldBody>
                                    @if (field.kind === "longText") {
                                        <textarea
                                            fuiTextarea
                                            [attr.aria-required]="required"
                                            rows="3"
                                            [value]="textOf(field)"
                                            [attr.placeholder]="field.placeholder || null"
                                            (valueChange)="set(field.id, $event)"
                                        ></textarea>
                                    } @else {
                                        <input
                                            fuiInput
                                            [attr.aria-required]="required"
                                            [type]="field.kind === 'email' ? 'email' : 'text'"
                                            [value]="textOf(field)"
                                            [attr.placeholder]="field.placeholder || null"
                                            (valueChange)="set(field.id, $event)"
                                        />
                                    }
                                </div>
                            </div>
                            @if (error) {
                                <span *fuiFieldError="true">{{ error }}</span>
                            }
                        </div>
                    }
                </div>
            }
            <button fuiClickableButton type="submit" [class]="submitClass" [disabled]="pending() || fields().length === 0">@if (pending()) {<svg fuiSpinner aria-hidden="true"></svg>}{{ pending() ? "Sending…" : "Submit" }}</button>
        </form>
    `,
})
export class FormPreview {
    readonly fields = input.required<FormField[]>();
    private readonly toasts = injectToastManager<ToastData>();
    private readonly form =
        viewChild.required<ElementRef<HTMLFormElement>>("form");
    protected readonly baseId = `builder-02-preview-${++previews}`;
    protected readonly formTitle = FORM_TITLE;
    protected readonly formClass = "mx-auto w-full max-w-md";
    protected readonly emptyClass = "text-sm text-palette-accent/85";
    protected readonly choiceColumn = "flex flex-col gap-1.5";
    protected readonly submitClass = "palette-neutral self-start";
    // Replaced, never mutated (as React's state).
    protected readonly values = signal<Record<string, Value>>({});
    protected readonly errors = signal<Record<string, string>>({});
    protected readonly pending = signal(false);

    protected set(id: string, value: Value): void {
        this.values.update((all) => ({ ...all, [id]: value }));
        this.errors.update(({ [id]: _cleared, ...rest }) => rest);
    }

    protected textOf(field: FormField): string {
        const value = this.values()[field.id];
        return typeof value === "string" ? value : "";
    }

    protected dateOf(field: FormField): PlainDate | null {
        const value = this.values()[field.id];
        return value && typeof value === "object" ? value : null;
    }

    // An option is its value: blank lines and repeats are left out.
    protected optionsOf(field: FormField): string[] {
        return [
            ...new Set(field.options.map((option) => option.trim())),
        ].filter(Boolean);
    }

    // The Select's items, as Fragiola Primitives takes them (`{ value,
    // label }`), so its Value shows the chosen option: React's Select reads
    // the label from the item.
    protected itemsOf(field: FormField): { value: string; label: string }[] {
        return this.optionsOf(field).map((option) => ({
            value: option,
            label: option,
        }));
    }

    protected asText(value: unknown): string {
        return String(value);
    }

    #filled(field: FormField): boolean {
        const value = this.values()[field.id];
        if (typeof value === "string") return value.trim() !== "";
        return Boolean(value);
    }

    protected async submit(event: Event): Promise<void> {
        event.preventDefault();
        if (this.pending()) return;
        const fields = this.fields();
        const found: Record<string, string> = {};
        for (const field of fields) {
            if (field.required && !this.#filled(field))
                found[field.id] =
                    field.kind === "checkbox" || field.kind === "switch"
                        ? `${field.label || "This field"} is required.`
                        : `Fill in ${field.label || "this field"}.`;
        }
        this.errors.set(found);
        const first = fields.find((field) => found[field.id]);
        if (first) {
            this.form()
                .nativeElement.querySelector<HTMLElement>(
                    `[data-field="${first.id}"] :is(input:not([type=hidden]), textarea, button, [role=radio], [role=checkbox], [role=switch])`,
                )
                ?.focus();
            return;
        }
        this.pending.set(true);
        await submitForm(
            Object.fromEntries(
                fields.map((field) => [
                    nameOf(field.label, field.id),
                    this.values()[field.id] ?? null,
                ]),
            ),
        );
        this.pending.set(false);
        this.toasts.add({
            title: "Response sent",
            description: `${FORM_TITLE}: ${fields.length} field${fields.length === 1 ? "" : "s"} submitted.`,
            data: {
                icon: LucideCircleCheck,
                palette: "palette-green",
            } satisfies ToastData,
        });
    }
}
