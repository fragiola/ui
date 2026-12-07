import { Component, computed, input } from "@angular/core";
import {
    type DataGridFeature,
    type HeaderCellInfo,
    injectDataGrid,
    injectGridView,
} from "@fragiola/data-grid-angular";
import type { FilteringTypes } from "@fragiola/data-grid-angular/filtering";
import { Input } from "#/atoms/fields";
import { sheet } from "#/families/sheet";
import { cn } from "#/lib/cn";
import { FIELD } from "#/ui/field";
import { SELECT } from "#/ui/select";
import { installed } from "./installed";

// A column's filter (filtering()), in Angular (React's:
// ui/data-grid/features/header-filter.tsx), under its name in the header
// cell: the column filters the grid's model holds (`column-filter.set`),
// which rows in memory (`injectLocalRows`) or a server apply. A text field
// — the registry's Input in a Field frame (rule 3) — keeps the rows whose
// value contains the text; with `options` (or the column's
// `meta.filterOptions`) a select — the registry's Select — keeps the rows
// equal to the choice ("All" clears it). In the grid it is a control of its
// header cell: a click (or F2) hands it the keys, Escape gives them back,
// and a click on it never sorts. Named "Filter <column>". Nothing without
// filtering() installed, on a group's header cell, or on a column whose
// `meta.filterable` is false. With it, the styled Root makes header rows
// tall enough for a name above a filter:
//
//   <div fuiDataGridHeaderFilter [cell]="cell"></div>
//
// A component whose host is `contents`, holding the field or the select.

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/**
 * A choice of an enumerated column's filter: a value (shown as text), or a
 * value and its label. The value is compared with the cells' as it is, so
 * a number column takes numbers.
 */
type FilterOption =
    | string
    | number
    | boolean
    | { value: unknown; label: string };

// The select's value for "every row"; a choice's is its index.
const ALL = "all";

const optionOf = (option: FilterOption) =>
    typeof option === "object"
        ? option
        : { value: option, label: String(option) };

@Component({
    selector: "[fuiDataGridHeaderFilter]",
    imports: [FIELD, Input, SELECT],
    host: { class: "contents" },
    template: `
        @if (filter(); as filter) {
            @if (filter.items) {
                <ng-container fuiSelectRoot [items]="filter.items" [value]="filter.chosen" (valueChange)="choose($event)">
                    <button fuiSelectTrigger data-slot="data-grid-header-filter" [attr.aria-label]="filter.name" [class]="selectClass()"><span fuiSelectValue></span></button>
                    <ng-template fuiSelectContent>
                        @for (item of filter.items; track item.value) {
                            <div fuiSelectItem [value]="item.value">{{ item.label }}</div>
                        }
                    </ng-template>
                </ng-container>
            } @else {
                <div fuiFieldRoot data-slot="data-grid-header-filter" [class]="fieldClass()">
                    <div fuiFieldRow [class]="frame">
                        <input fuiInput [attr.aria-label]="filter.name" [attr.placeholder]="placeholder()" [value]="filter.text" (valueChange)="set($event)" [class]="control" />
                    </div>
                </div>
            }
        }
    `,
})
export class DataGridHeaderFilter<TRow = unknown> {
    /** The header cell whose column it filters. */
    readonly cell = input.required<HeaderCellInfo<TRow>>();
    /**
     * An enumerated column's choices: a select instead of a text field.
     * Unless given, the column's `meta.filterOptions`.
     */
    readonly options = input<readonly FilterOption[]>();
    /** The text field's placeholder: "Filter" unless given. */
    readonly placeholder = input("Filter");
    readonly userClass = input<ClassValue>("", { alias: "class" });

    readonly #grid = injectDataGrid<
        TRow,
        readonly [DataGridFeature<FilteringTypes>]
    >();
    // the view moves with the filters: the field follows them
    readonly #view = injectGridView<TRow>();

    protected readonly frame = sheet.filterFrame();
    protected readonly control = sheet.filterControl();

    /** What it shows: nothing, a text field, or a select of choices. */
    protected readonly filter = computed(() => {
        this.#view();
        const model = this.#grid.model;
        const column = this.cell().column;
        if (!installed(model, "filtering") || !column) return null;
        const { filterable, filterOptions } = column.meta ?? {};
        if (filterable === false) return null;
        const columnKey = column.key;
        const value = model.get("column-filter-by", { columnKey });
        const choices = (
            this.options() ??
            (filterOptions as readonly FilterOption[] | undefined)
        )?.map(optionOf);
        const index = Array.isArray(value)
            ? (choices ?? []).findIndex((choice) =>
                  Object.is(choice.value, value[0]),
              )
            : -1;
        return {
            columnKey,
            name: `Filter ${column.name ?? column.key}`,
            text: typeof value === "string" ? value : "",
            choices,
            items: choices && [
                { value: ALL, label: "All" },
                ...choices.map((choice, i) => ({
                    value: String(i),
                    label: choice.label,
                })),
            ],
            chosen: index < 0 ? ALL : String(index),
        };
    });

    protected readonly selectClass = computed(() =>
        cn(sheet.filter(), sheet.filterControl(), this.userClass()),
    );
    protected readonly fieldClass = computed(() =>
        cn(sheet.filter(), this.userClass()),
    );

    protected set(next: unknown): void {
        const filter = this.filter();
        if (!filter) return;
        this.#grid.model.run("column-filter.set", {
            columnKey: filter.columnKey,
            value: next,
        });
    }

    // a list matches equal values (`injectLocalRows`)
    protected choose(choice: unknown): void {
        const choices = this.filter()?.choices ?? [];
        this.set(
            choice === ALL || choice == null
                ? undefined
                : [choices[Number(choice)]?.value],
        );
    }
}
