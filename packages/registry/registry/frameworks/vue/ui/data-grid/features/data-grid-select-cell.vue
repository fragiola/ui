<script setup lang="ts">
import {
    type DataGridFeature,
    useDataGrid,
    useGridView,
} from "@fragiola/data-grid-vue";
import type { RowSelectionTypes } from "@fragiola/data-grid-vue/row-selection";
import type { ChangeDetails } from "@fragiola/primitives-vue/checkbox";
import { computed, type HTMLAttributes } from "vue";
import { sheet } from "#/families/sheet";
import { cn } from "#/lib/cn";
import { Checkbox } from "#/ui/checkbox";
import { installed } from "./installed";

// A row's check box (rowSelection()), for a column's `renderCell`: the
// registry's Checkbox, checked while its row is selected, disabled while it
// cannot be (`isRowSelectable`). A click toggles the row; Shift+click
// selects from the last row toggled to this one. In the grid it is a
// control of its cell, no tab stop of its own: Enter reaches it and Space
// checks it; Shift+Space selects the active row anywhere. Named "Select
// row" unless given an `aria-label` (name the row: "Select Ada"). Nothing
// without rowSelection() installed. A `checked-change` listener runs after
// the toggle.
defineOptions({ inheritAttrs: false });

const props = withDefaults(
    defineProps<{
        /** The row it selects: the `rowIndex` a column's `renderCell` gets. */
        rowIndex: number;
        disabled?: boolean | undefined;
        class?: HTMLAttributes["class"];
    }>(),
    { disabled: undefined, class: undefined },
);

const { model } = useDataGrid<
    unknown,
    readonly [DataGridFeature<RowSelectionTypes>]
>();
// the view moves with the selection: the box follows it
const view = useGridView();
const shown = installed(model, "rowSelection");
const checked = computed(() => {
    void view.value;
    return model.is("row-selected", { rowIndex: props.rowIndex });
});
const disabled = computed(() => {
    void view.value;
    return (
        props.disabled ??
        !model.is("row-selectable", { rowIndex: props.rowIndex })
    );
});

function toggle(_checked: boolean, details: ChangeDetails) {
    const event = details.event;
    model.run("selected-rows.toggle", {
        rowIndex: props.rowIndex,
        // A base may leave the event out of a programmatic change.
        extend:
            event !== undefined &&
            "shiftKey" in event &&
            event.shiftKey === true,
    });
}
</script>

<template>
    <Checkbox.Root
        v-if="shown"
        data-slot="data-grid-select-cell"
        aria-label="Select row"
        @checked-change="toggle"
        v-bind="$attrs"
        :checked="checked"
        :disabled="disabled"
        :class="cn(sheet.checkbox(), props.class)"
    >
        <Checkbox.Indicator />
    </Checkbox.Root>
</template>
