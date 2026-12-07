import { Component, computed, input } from "@angular/core";
import type { FieldOption } from "@fragiola/query-builder-angular";
import { query } from "#/families/query";
import { cn } from "#/lib/cn";
import { SELECT } from "#/ui/select";
import { flatOptions, optionLabel } from "../labels";
import type { TextValueProps } from "./text-value";

// One of a field's values (a `select` field, or another field to compare
// with), in Angular (React's: ui/query-builder/values/select-value.tsx):
// the registry's Select over its options, each shown by its `label` (else
// its value), groups flattened. An option's value is any JSON scalar, so
// the Select holds each option's place and the rule gets the value itself.
// `optionText` names an option that has no label of its own: the field's
// label for another field.

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

@Component({
    selector: "[fuiQueryBuilderSelectValue]",
    imports: [SELECT],
    host: { class: "contents" },
    template: `
        <ng-container
            fuiSelectRoot
            [items]="items()"
            [value]="index()"
            [disabled]="state().disabled"
            (valueChange)="pick($event)"
        >
            <button
                fuiSelectTrigger
                [attr.data-query-builder-part]="attribute('data-query-builder-part')"
                [attr.data-node-id]="attribute('data-node-id')"
                [attr.data-disabled]="attribute('data-disabled')"
                [attr.aria-invalid]="attribute('aria-invalid')"
                [attr.aria-label]="name()"
                [class]="classes()"
            >
                <span fuiSelectValue placeholder="Choose…"></span>
            </button>
            <ng-template fuiSelectContent>
                @for (item of items(); track item.value) {
                    <div fuiSelectItem [value]="item.value">{{ item.label }}</div>
                }
            </ng-template>
        </ng-container>
    `,
})
export class QueryBuilderSelectValue {
    readonly state = input.required<TextValueProps["state"]>();
    readonly control = input.required<TextValueProps["control"]>();
    readonly set = input.required<TextValueProps["set"]>();
    readonly name = input.required<TextValueProps["name"]>();
    readonly userClass = input<ClassValue>("", { alias: "class" });
    /** An option's name when it has no label of its own (default: its label, else its value). */
    readonly optionText = input<(option: FieldOption) => string>(optionLabel);
    protected readonly options = computed(() =>
        flatOptions(this.state().options),
    );
    protected readonly items = computed(() =>
        this.options().map((option, index) => ({
            value: String(index),
            label: this.optionText()(option),
        })),
    );
    protected readonly index = computed(() => {
        const { value } = this.state();
        const index = this.options().findIndex((option) =>
            Object.is(option.value, value),
        );
        return index < 0 ? null : String(index);
    });
    protected readonly classes = computed(() =>
        cn(query.valueSelect(), this.userClass()),
    );

    protected attribute(name: string) {
        return this.control()[name] ?? null;
    }

    protected pick(next: unknown) {
        const option = this.options()[Number(next)];
        if (next != null && option) this.set()(option.value);
    }
}
