import { Component, computed, input } from "@angular/core";
import { field } from "#/families/field";
import { query } from "#/families/query";
import { cn } from "#/lib/cn";
import { COMBOBOX } from "#/ui/combobox";
import { flatOptions, optionLabel } from "../labels";
import type { TextValueProps } from "./text-value";

// Several of a field's values (`in`, `notIn` on a `select` field), in
// Angular (React's: ui/query-builder/values/multiselect-value.tsx): the
// registry's multiple Combobox, each chosen value a chip with its remove
// button, the input filtering the options. As SelectValue, it holds each
// option's place and the rule gets the values themselves.

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

type Item = { value: string; label: string };

@Component({
    selector: "[fuiQueryBuilderMultiselectValue]",
    imports: [COMBOBOX],
    host: { class: "contents" },
    // the part's attributes on the box; its input is named, not marked
    template: `
        <ng-container
            fuiComboboxRoot
            multiple
            [items]="items()"
            [value]="value()"
            [disabled]="state().disabled"
            (valueChange)="change($event)"
        >
            <div
                fuiComboboxChips
                [attr.data-query-builder-part]="attribute('data-query-builder-part')"
                [attr.data-node-id]="attribute('data-node-id')"
                [attr.data-disabled]="attribute('data-disabled')"
                [class]="classes()"
            >
                <ng-template fuiComboboxValue let-values>
                    @for (index of list(values); track index) {
                        <div fuiComboboxChip>{{ labelOf(index) }}<button fuiComboboxChipRemove [attr.aria-label]="'Remove ' + labelOf(index)"></button></div>
                    }
                    <input fuiComboboxInput [attr.aria-label]="name()" />
                </ng-template>
            </div>
            <ng-template fuiComboboxContent>
                <div fuiComboboxList #matches="fuiComboboxList">
                    @for (item of entries(matches.entries()); track item.value) {
                        <div fuiComboboxItem [value]="item.value">{{ item.label }}</div>
                    }
                </div>
                <div fuiComboboxEmpty>No match.</div>
            </ng-template>
        </ng-container>
    `,
})
export class QueryBuilderMultiselectValue {
    readonly state = input.required<TextValueProps["state"]>();
    readonly control = input.required<TextValueProps["control"]>();
    readonly set = input.required<TextValueProps["set"]>();
    readonly name = input.required<TextValueProps["name"]>();
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly options = computed(() =>
        flatOptions(this.state().options),
    );
    protected readonly items = computed<Item[]>(() =>
        this.options().map((option, index) => ({
            value: String(index),
            label: optionLabel(option),
        })),
    );
    protected readonly value = computed(() => {
        const { value } = this.state();
        const chosen = Array.isArray(value) ? value : [];
        return this.items()
            .filter((_, index) =>
                chosen.some((each) =>
                    Object.is(each, this.options()[index]?.value),
                ),
            )
            .map((item) => item.value);
    });
    protected readonly classes = computed(() =>
        cn(field.row(), query.chips(), query.value(), this.userClass()),
    );

    protected attribute(name: string) {
        return this.control()[name] ?? null;
    }

    protected labelOf(index: string) {
        return this.items()[Number(index)]?.label ?? index;
    }

    protected list(values: unknown): string[] {
        return Array.isArray(values) ? values : [];
    }

    protected entries(entries: readonly unknown[]): Item[] {
        return entries as Item[];
    }

    protected change(next: unknown) {
        const indexes = Array.isArray(next) ? (next as string[]) : [];
        this.set()(
            indexes.flatMap((index) => {
                const option = this.options()[Number(index)];
                return option ? [option.value] : [];
            }),
        );
    }
}
