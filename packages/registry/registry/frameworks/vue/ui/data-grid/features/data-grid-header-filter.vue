<script setup lang="ts" generic="TRow">
import {
    type DataGridFeature,
    type HeaderCellInfo,
    useDataGrid,
    useGridView,
} from "@fragiola/data-grid-vue";
import type { FilteringTypes } from "@fragiola/data-grid-vue/filtering";
import { computed, type HTMLAttributes } from "vue";
import { Input } from "#/atoms/fields";
import { sheet } from "#/families/sheet";
import { cn } from "#/lib/cn";
import { Field } from "#/ui/field";
import { Select } from "#/ui/select";
import { installed } from "./installed";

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

// A column's filter (filtering()), under its name in the header cell: the
// column filters the grid's model holds (`column-filter.set`), which rows
// in memory (`useLocalRows`) or a server apply. A text field — the
// registry's Input in a Field frame (rule 3) — keeps the rows whose value
// contains the text; with `options` (or the column's `meta.filterOptions`)
// a select — the registry's Select — keeps the rows equal to the choice
// ("All" clears it). In the grid it is a control of its header cell: a
// click (or F2) hands it the keys, Escape gives them back, and a click on
// it never sorts. Named "Filter <column>". Nothing without filtering()
// installed, on a group's header cell, or on a column whose
// `meta.filterable` is false. With it, the styled Root makes header rows
// tall enough for a name above a filter.
const props = withDefaults(
    defineProps<{
        /** The header cell whose column it filters. */
        cell: HeaderCellInfo<TRow>;
        /**
         * An enumerated column's choices: a select instead of a text field.
         * Unless given, the column's `meta.filterOptions`.
         */
        options?: readonly FilterOption[] | undefined;
        /** The text field's placeholder: "Filter" unless given. */
        placeholder?: string | undefined;
        class?: HTMLAttributes["class"];
    }>(),
    { options: undefined, placeholder: "Filter", class: undefined },
);

// The select's value for "every row"; a choice's is its index.
const ALL = "all";

const optionOf = (option: FilterOption) =>
    typeof option === "object"
        ? option
        : { value: option, label: String(option) };

const { model } = useDataGrid<
    TRow,
    readonly [DataGridFeature<FilteringTypes>]
>();
// the view moves with the filters: the field follows them
const view = useGridView();

const column = computed(() => props.cell.column);
const shown = computed(
    () =>
        installed(model, "filtering") &&
        column.value !== undefined &&
        column.value.meta?.filterable !== false,
);
const name = computed(
    () => `Filter ${column.value?.name ?? column.value?.key}`,
);
const value = computed(() => {
    void view.value;
    const columnKey = column.value?.key;
    return columnKey === undefined
        ? undefined
        : model.get("column-filter-by", { columnKey });
});
const set = (next: unknown) => {
    const columnKey = column.value?.key;
    if (columnKey !== undefined) {
        model.run("column-filter.set", { columnKey, value: next });
    }
};
const choices = computed(() =>
    (
        props.options ??
        (column.value?.meta?.filterOptions as
            | readonly FilterOption[]
            | undefined)
    )?.map(optionOf),
);
const items = computed(() => [
    { value: ALL, label: "All" },
    ...(choices.value ?? []).map((choice, index) => ({
        value: String(index),
        label: choice.label,
    })),
]);
const chosen = computed(() => {
    const current = value.value;
    const index = Array.isArray(current)
        ? (choices.value ?? []).findIndex((choice) =>
              Object.is(choice.value, current[0]),
          )
        : -1;
    return index < 0 ? ALL : String(index);
});

function choose(choice: string | null | undefined) {
    // a list matches equal values (`useLocalRows`)
    set(
        choice === ALL || choice == null
            ? undefined
            : [choices.value?.[Number(choice)]?.value],
    );
}
</script>

<template>
    <Select.Root v-if="shown && choices" :items="items" :value="chosen" @update:value="choose">
        <Select.Trigger
            data-slot="data-grid-header-filter"
            :aria-label="name"
            :class="cn(sheet.filter(), sheet.filterControl(), props.class)"
        >
            <Select.Value />
        </Select.Trigger>
        <Select.Content>
            <Select.Item v-for="item in items" :key="item.value" :value="item.value">{{ item.label }}</Select.Item>
        </Select.Content>
    </Select.Root>
    <Field.Root v-else-if="shown" data-slot="data-grid-header-filter" :class="cn(sheet.filter(), props.class)">
        <Field.Row :class="sheet.filterFrame()">
            <Input
                :aria-label="name"
                :placeholder="props.placeholder"
                :value="typeof value === 'string' ? value : ''"
                :class="sheet.filterControl()"
                @update:value="(text: string) => set(text)"
            />
        </Field.Row>
    </Field.Root>
</template>
