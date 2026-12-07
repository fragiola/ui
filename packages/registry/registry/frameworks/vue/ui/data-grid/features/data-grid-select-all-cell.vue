<script setup lang="ts">
import { type RowKey, useDataGrid } from "@fragiola/data-grid-vue";
import { useSelectAll } from "@fragiola/data-grid-vue/row-selection";
import type { HTMLAttributes } from "vue";
import { sheet } from "#/families/sheet";
import { cn } from "#/lib/cn";
import { Checkbox } from "#/ui/checkbox";
import { installed } from "./installed";

// "Select all" (rowSelection()), for a column's `renderHeaderCell`: the
// registry's Checkbox, tri-state from the package's `useSelectAll` —
// checked while every row of `rowKeys` is selected, mixed (a dash, on the
// checked box's fill) while some are. A click selects them all, or clears
// them when all are. Disabled while it would do nothing (single mode with
// nothing selected). Named "Select all rows" unless given an `aria-label`.
// Nothing without rowSelection() installed. A `checked-change` listener
// runs after the toggle.
defineOptions({ inheritAttrs: false });

const props = withDefaults(
    defineProps<{
        /**
         * The rows it selects and clears: the rows shown, a page, or every
         * filtered row — leave out the rows that cannot be selected.
         */
        rowKeys: readonly RowKey[];
        disabled?: boolean | undefined;
        class?: HTMLAttributes["class"];
    }>(),
    { disabled: undefined, class: undefined },
);

const { model } = useDataGrid();
const all = useSelectAll(() => props.rowKeys);
const shown = installed(model, "rowSelection");
</script>

<template>
    <Checkbox.Root
        v-if="shown"
        data-slot="data-grid-select-all-cell"
        aria-label="Select all rows"
        @checked-change="all.toggle()"
        v-bind="$attrs"
        :checked="all.status === 'all'"
        :indeterminate="all.status === 'some'"
        :disabled="props.disabled ?? !all.canToggle"
        :class="cn(sheet.checkbox(), props.class)"
    >
        <Checkbox.Indicator />
    </Checkbox.Root>
</template>
