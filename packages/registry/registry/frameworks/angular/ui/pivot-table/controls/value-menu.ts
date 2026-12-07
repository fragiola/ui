import { Component, computed, input } from "@angular/core";
import { injectValueControls } from "@fragiola/pivot-table-angular";
import { LucideChevronDown, LucideTrash } from "@lucide/angular";
import { ClickableButton } from "#/atoms/clickable";
import { pivot } from "#/families/pivot";
import { cn } from "#/lib/cn";
import { FIELD } from "#/ui/field";
import {
    aggregatorLabel,
    type FieldLabels,
    fieldLabel,
    valueLabel,
} from "#/ui/pivot-table/labels";
import { POPOVER } from "#/ui/popover";
import { SELECT } from "#/ui/select";

// A value's menu, in Angular (React's: ui/pivot-table/controls/
// value-menu.tsx), on the registry's Popover: its label ("Sum of Revenue")
// and a chevron open its aggregator (Select) and the fields it reads (a
// Select per input of the aggregator), and "Remove" — wired by the
// package's `injectValueControls` (`value.set-aggregator`,
// `value.set-fields`, `value.remove`).
//
//   <span fuiPivotTableValueMenu [valueId]="valueId" [fields]="fields"></span>
//
// Put it inside its Value. Give it the field configs with their labels
// (`{ name, label }`), which name the fields and the value; the
// aggregators are named by their English defaults (../labels.ts). A
// component whose host is `contents`: its button and popover are its own
// markup.

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** An option of a picker: its value and its words. */
type Option = { readonly value: string; readonly label: string };

@Component({
    selector: "[fuiPivotTableValueMenu]",
    imports: [
        ClickableButton,
        FIELD,
        POPOVER,
        SELECT,
        LucideChevronDown,
        LucideTrash,
    ],
    host: { class: "contents" },
    template: `@if (controls.state().value; as value) {<ng-container fuiPopoverRoot><button fuiPopoverTrigger fuiClickableButton variant="ghost" size="xs" [class]="triggerClass()"><span [class]="labelClass">{{ label() }}</span><svg lucideChevronDown aria-hidden="true"></svg></button><ng-template fuiPopoverContent [class]="contentClass"><h2 fuiPopoverTitle>{{ label() }}</h2><div fuiFieldRoot [class]="pickerClass"><label fuiFieldLabel>Aggregator</label><ng-container fuiSelectRoot [items]="aggregators()" [value]="value.aggregator" (valueChange)="setAggregator($event)"><button fuiSelectTrigger><span fuiSelectValue></span></button><ng-template fuiSelectContent>@for (item of aggregators(); track item.value) {<div fuiSelectItem [value]="item.value">{{ item.label }}</div>}</ng-template></ng-container></div>@for (input of inputs(); track input) {<div fuiFieldRoot [class]="pickerClass"><label fuiFieldLabel>{{ pickerLabel(input) }}</label><ng-container fuiSelectRoot [items]="options()" [value]="value.fields[input] ?? null" (valueChange)="setField(input, $event)"><button fuiSelectTrigger><span fuiSelectValue></span></button><ng-template fuiSelectContent>@for (item of options(); track item.value) {<div fuiSelectItem [value]="item.value">{{ item.label }}</div>}</ng-template></ng-container></div>}<button fuiClickableButton variant="outline" size="sm" [class]="removeClass" (click)="controls.remove()"><svg lucideTrash aria-hidden="true"></svg>Remove</button></ng-template></ng-container>}`,
})
export class PivotTableValueMenu {
    /** The value. */
    readonly valueId = input.required<string>();
    /** The field configs, for their labels (`{ name, label }`). */
    readonly fields = input<FieldLabels | undefined>(undefined);
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly controls = injectValueControls(() => this.valueId());
    protected readonly label = computed(() => {
        const value = this.controls.state().value;
        return value ? valueLabel(this.fields(), value) : "";
    });
    /** One picker per input of the aggregator, in order. */
    protected readonly inputs = computed(() =>
        Array.from(
            { length: this.controls.state().aggregator?.inputs ?? 0 },
            (_, input) => input,
        ),
    );
    protected readonly aggregators = computed((): Option[] =>
        this.controls.state().aggregators.map((each) => ({
            value: each.id,
            label: aggregatorLabel(each.id),
        })),
    );
    protected readonly options = computed((): Option[] =>
        this.controls.state().fields.map((each) => ({
            value: each.name as string,
            label: fieldLabel(this.fields(), each.name),
        })),
    );
    protected readonly triggerClass = computed(() =>
        cn(pivot.valueTrigger(), this.userClass()),
    );
    protected readonly labelClass = pivot.fieldLabel();
    protected readonly contentClass = pivot.valueContent();
    protected readonly pickerClass = pivot.valuePicker();
    protected readonly removeClass = pivot.valueRemove();

    /** A field picker's label: Field, numbered when the aggregator reads several. */
    protected pickerLabel(input: number): string {
        return this.inputs().length > 1 ? `Field ${input + 1}` : "Field";
    }

    protected setAggregator(next: string | null): void {
        if (typeof next === "string") this.controls.setAggregator(next);
    }

    protected setField(input: number, next: string | null): void {
        const value = this.controls.state().value;
        if (typeof next !== "string" || !value) return;
        const read = [...value.fields];
        read[input] = next;
        this.controls.setFields(read);
    }
}
