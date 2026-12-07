import { Component, computed, input } from "@angular/core";
import { injectFieldFilter } from "@fragiola/pivot-table-angular";
import { LucideFunnel } from "@lucide/angular";
import { ClickableButton } from "#/atoms/clickable";
import { Input } from "#/atoms/fields";
import { pivot } from "#/families/pivot";
import { cn } from "#/lib/cn";
import { CHECKBOX } from "#/ui/checkbox";
import { FIELD } from "#/ui/field";
import { keyLabel } from "#/ui/pivot-table/labels";
import { POPOVER } from "#/ui/popover";

// A field's filter, in Angular (React's: ui/pivot-table/controls/
// field-filter.tsx), on the registry's Popover: a funnel button that opens
// its search (Field + Input), its values with their counts as check boxes
// (Checkbox), "Only" beside each, and "Show all" — wired by the package's
// `injectFieldFilter` (`filter.toggle-value`, `filter.only`,
// `filter.clear`; the search narrows the list, never the filter). The
// button is `checked` while a filter applies to the field.
//
//   <span fuiPivotTableFieldFilter [field]="field" [label]="label"></span>
//
// Put it inside its Field, after its label. Give it the field's `label`,
// which names the button ("Filter Region") and titles the popover — the
// name unless given. A component whose host is `contents`: its button and
// popover are its own markup.

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

const COUNT = new Intl.NumberFormat();

@Component({
    selector: "[fuiPivotTableFieldFilter]",
    imports: [ClickableButton, Input, CHECKBOX, FIELD, POPOVER, LucideFunnel],
    host: { class: "contents" },
    template: `<ng-container fuiPopoverRoot><button fuiPopoverTrigger fuiClickableButton variant="icon" shape="square" size="xs" [attr.data-checked]="filter.state().filtered ? '' : null" [attr.aria-label]="'Filter ' + name()" [class]="triggerClass()"><svg lucideFunnel aria-hidden="true"></svg></button><ng-template fuiPopoverContent [class]="contentClass"><h2 fuiPopoverTitle>{{ name() }}</h2><div fuiFieldRoot><div fuiFieldRow><input fuiInput [attr.aria-label]="'Search ' + name()" placeholder="Search" [value]="filter.state().search" (valueChange)="filter.setSearch($event)" /></div></div><div [class]="valuesClass">@for (each of filter.state().values; track each.value) {<div [class]="valueClass"><div fuiFieldChoiceRoot><button fuiCheckboxRoot [checked]="each.included" (checkedChange)="filter.toggle(each.value)"><span fuiCheckboxIndicator></span></button><label fuiFieldLabel>{{ keyLabel(each.value) }} <span [class]="countClass">{{ count(each.count) }}</span></label></div><button fuiClickableButton variant="ghost" size="sm" [attr.aria-label]="'Only ' + keyLabel(each.value)" (click)="filter.only(each.value)">Only</button></div>}</div><button fuiClickableButton variant="outline" size="sm" [disabled]="!filter.state().filtered" (click)="filter.clear()">Show all</button></ng-template></ng-container>`,
})
export class PivotTableFieldFilter {
    /** The field. */
    readonly field = input.required<string>();
    /** The field's label (default: its name). */
    readonly label = input<string | undefined>(undefined);
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly filter = injectFieldFilter(() => this.field());
    protected readonly name = computed(() => this.label() ?? this.field());
    protected readonly triggerClass = computed(() =>
        cn(pivot.filterTrigger(), this.userClass()),
    );
    protected readonly contentClass = pivot.filterContent();
    protected readonly valuesClass = pivot.filterValues();
    protected readonly valueClass = pivot.filterValue();
    protected readonly countClass = pivot.count();
    protected readonly keyLabel = keyLabel;
    protected count(value: number): string {
        return COUNT.format(value);
    }
}
