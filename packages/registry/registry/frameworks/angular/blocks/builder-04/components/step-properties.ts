import { NgTemplateOutlet } from "@angular/common";
import {
    Component,
    computed,
    type ElementRef,
    input,
    output,
    viewChild,
} from "@angular/core";
import type { FlowNode } from "@fragiola/flow-angular";
import { LucideMousePointerClick, LucideTrash2 } from "@lucide/angular";
import { CLICKABLE } from "#/atoms/clickable";
import { Input } from "#/atoms/fields";
import { iconOf } from "#/blocks/builder-04/components/step-format";
import { StepIcon } from "#/blocks/builder-04/components/step-icon";
import {
    ACTION_APPS,
    CONDITION_FIELDS,
    CONDITION_OPERATORS,
    DELAY_UNITS,
    KINDS,
    TRIGGER_SOURCES,
    type WorkflowTypes,
} from "#/blocks/builder-04/data";
import { EMPTY } from "#/ui/empty";
import { FIELD } from "#/ui/field";
import { NUMBER_FIELD } from "#/ui/number-field";
import { SELECT } from "#/ui/select";
import { SWITCH } from "#/ui/switch";

type Node = FlowNode<WorkflowTypes>;
// A shallow patch of the selected step's data.
type Patch = Record<string, string | number | boolean>;

const titles = <K extends string>(
    record: Record<K, { title: string }>,
): Record<K, string> =>
    Object.fromEntries(
        Object.entries(record).map(([key, value]) => [
            key,
            (value as { title: string }).title,
        ]),
    ) as Record<K, string>;

// A select's items, as Fragiola Primitives takes them (`{ value, label }`):
// React's Select takes the record itself.
const optionsOf = (record: Record<string, string>) =>
    Object.entries(record).map(([value, label]) => ({ value, label }));

/** Each panel's ids apart from another's (React's useId). */
let panels = 0;

// The selected step's properties: its name, the fields of its kind (where a
// trigger starts, which app an action uses and on what, a condition's
// field and test, a pair of selects, and the value it compares, a delay's
// length and unit), and whether it is on (a step that is off is skipped by
// a run). Every change is the step's at once: the card on the canvas and
// the JSON follow. React's `onChange` and `onRemove` are the `(change)` and
// `(remove)` outputs; its `nameRef` is `focusName()`. React's TextField and
// Choice are the `text` and `choice` templates here.
@Component({
    selector: "[fuiStepProperties]",
    imports: [
        CLICKABLE,
        EMPTY,
        FIELD,
        Input,
        LucideMousePointerClick,
        LucideTrash2,
        NgTemplateOutlet,
        NUMBER_FIELD,
        SELECT,
        StepIcon,
        SWITCH,
    ],
    host: { class: "contents" },
    template: `
        <ng-template #text let-label="label" let-value="value" let-key="key">
            <div fuiFieldRoot>
                <label fuiFieldLabel>{{ label }}</label>
                <div fuiFieldRow>
                    <div fuiFieldBody>
                        <input fuiInput [value]="value" (valueChange)="set(key, $event)" />
                    </div>
                </div>
            </div>
        </ng-template>
        <ng-template #choice let-label="label" let-items="items" let-value="value" let-key="key">
            <div fuiFieldRoot>
                <label fuiFieldLabel>{{ label }}</label>
                <ng-container fuiSelectRoot [items]="items" [value]="value" (valueChange)="set(key, asText($event))">
                    <button fuiSelectTrigger [class]="full">
                        <span fuiSelectValue></span>
                    </button>
                    <ng-template fuiSelectContent>
                        @for (option of items; track option.value) {
                            <div fuiSelectItem [value]="option.value">{{ option.label }}</div>
                        }
                    </ng-template>
                </ng-container>
            </div>
        </ng-template>
        <aside [attr.aria-labelledby]="titleId" [class]="root">
            <h2 [id]="titleId" [class]="title">
                @if (node(); as step) {
                    <span fuiStepIcon [kind]="step.type" [icon]="iconOf(step)"></span>{{ kinds[step.type].title }} properties
                } @else {
                    Properties
                }
            </h2>
            @if (node(); as step) {
                <div fuiFieldRoot>
                    <label fuiFieldLabel>Name</label>
                    <div fuiFieldRow>
                        <div fuiFieldBody>
                            <input #name fuiInput [value]="step.data.label" (valueChange)="set('label', $event)" />
                        </div>
                    </div>
                </div>
                @if (trigger(); as data) {
                    <ng-container *ngTemplateOutlet="choice; context: { label: 'Starts on', items: sourceOptions, value: data.source, key: 'source' }" />
                    <ng-container *ngTemplateOutlet="text; context: { label: sources[data.source].detail, value: data.detail, key: 'detail' }" />
                }
                @if (action(); as data) {
                    <ng-container *ngTemplateOutlet="choice; context: { label: 'App', items: appOptions, value: data.app, key: 'app' }" />
                    <ng-container *ngTemplateOutlet="text; context: { label: apps[data.app].target, value: data.target, key: 'target' }" />
                }
                @if (condition(); as data) {
                    <div [class]="pair">
                        <ng-container *ngTemplateOutlet="choice; context: { label: 'Field', items: fieldOptions, value: data.field, key: 'field' }" />
                        <ng-container *ngTemplateOutlet="choice; context: { label: 'Test', items: operatorOptions, value: data.operator, key: 'operator' }" />
                    </div>
                    <ng-container *ngTemplateOutlet="text; context: { label: 'Value', value: data.value, key: 'value' }" />
                    <p [class]="note">Yes leads on from the step's bottom left handle, no from its bottom right one.</p>
                }
                @if (delay(); as data) {
                    <div [class]="pair">
                        <div fuiFieldRoot>
                            <label fuiFieldLabel>Wait for</label>
                            <div fuiNumberFieldRoot [value]="data.amount" [min]="1" [max]="90" (valueChange)="amount($event)">
                                <div fuiNumberFieldGroup>
                                    <button fuiNumberFieldDecrement></button>
                                    <div fuiFieldBody>
                                        <input fuiNumberFieldInput />
                                    </div>
                                    <button fuiNumberFieldIncrement></button>
                                </div>
                            </div>
                        </div>
                        <ng-container *ngTemplateOutlet="choice; context: { label: 'Unit', items: unitOptions, value: data.unit, key: 'unit' }" />
                    </div>
                }
                <div fuiFieldChoiceRoot>
                    <button fuiSwitchRoot [id]="enabledId" [checked]="step.data.enabled" (checkedChange)="set('enabled', $event)">
                        <span fuiSwitchThumb></span>
                    </button>
                    <label fuiFieldLabel [for]="enabledId">Step is on</label>
                </div>
                <button fuiClickableButton variant="outline" size="sm" [class]="deleteButton" (click)="remove.emit(step.id)">
                    <svg lucideTrash2 aria-hidden="true"></svg>
                    Delete step
                </button>
            } @else {
                <div fuiEmptyRoot>
                    <div fuiEmptyHeader>
                        <span fuiEmptyIcon><svg lucideMousePointerClick aria-hidden="true"></svg></span>
                        <h3 fuiEmptyTitle>{{ emptyTitle() }}</h3>
                        <p fuiEmptyDescription>Select one step on the canvas to change its name, its settings and whether it is on.</p>
                    </div>
                </div>
            }
        </aside>
    `,
})
export class StepProperties {
    /** the selected steps (the panel edits one) */
    readonly selected = input.required<readonly Node[]>();
    readonly change = output<{ nodeId: string; patch: Patch }>();
    readonly remove = output<string>();
    readonly #id = `builder-04-properties-${++panels}`;
    protected readonly titleId = `${this.#id}-title`;
    protected readonly enabledId = `${this.#id}-enabled`;
    protected readonly node = computed(() => {
        const selected = this.selected();
        return selected.length === 1 ? selected[0] : undefined;
    });
    protected readonly trigger = computed(() => {
        const node = this.node();
        return node?.type === "trigger" ? node.data : undefined;
    });
    protected readonly action = computed(() => {
        const node = this.node();
        return node?.type === "action" ? node.data : undefined;
    });
    protected readonly condition = computed(() => {
        const node = this.node();
        return node?.type === "condition" ? node.data : undefined;
    });
    protected readonly delay = computed(() => {
        const node = this.node();
        return node?.type === "delay" ? node.data : undefined;
    });
    protected readonly emptyTitle = computed(() => {
        const count = this.selected().length;
        return count > 1 ? `${count} steps selected` : "No step selected";
    });
    protected readonly iconOf = iconOf;
    protected readonly kinds = KINDS;
    protected readonly sources = TRIGGER_SOURCES;
    protected readonly apps = ACTION_APPS;
    protected readonly sourceOptions = optionsOf(titles(TRIGGER_SOURCES));
    protected readonly appOptions = optionsOf(titles(ACTION_APPS));
    protected readonly fieldOptions = optionsOf(CONDITION_FIELDS);
    protected readonly operatorOptions = optionsOf(CONDITION_OPERATORS);
    protected readonly unitOptions = optionsOf(DELAY_UNITS);
    protected readonly root = "@container flex flex-col gap-4 p-4";
    protected readonly title = "flex items-center gap-2 text-sm font-medium";
    protected readonly full = "w-full";
    protected readonly pair = "grid grid-cols-1 gap-3 @xs:grid-cols-2";
    protected readonly note = "text-xs text-palette-accent/85";
    protected readonly deleteButton = "palette-danger self-start";
    private readonly name = viewChild<ElementRef<HTMLInputElement>>("name");

    /** Moves the focus to the step's name (React's `nameRef`). */
    focusName(): void {
        this.name()?.nativeElement.focus();
    }

    protected set(key: string, value: string | number | boolean): void {
        const node = this.node();
        if (node)
            this.change.emit({ nodeId: node.id, patch: { [key]: value } });
    }

    protected amount(value: number | null): void {
        if (value !== null) this.set("amount", value);
    }

    protected asText(value: unknown): string {
        return String(value);
    }
}
