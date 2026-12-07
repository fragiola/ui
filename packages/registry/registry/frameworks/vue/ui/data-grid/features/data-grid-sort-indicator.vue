<script setup lang="ts" generic="TRow">
import {
    type HeaderCellInfo,
    useDataGrid,
    useGridView,
    useHeaderCell,
} from "@fragiola/data-grid-vue";
import { sortColumnsOf } from "@fragiola/data-grid-vue/sorting";
import { ArrowDownIcon, ArrowUpDownIcon, ArrowUpIcon } from "@lucide/vue";
import { computed, type HTMLAttributes } from "vue";
import { sheet } from "#/families/sheet";
import { cn } from "#/lib/cn";
import { installed } from "./installed";

// The sort's mark in a header cell (sorting()): an arrow up while its
// column sorts ascending, down while descending, and — while more than one
// column sorts — its place in the sort beside it. An unsorted sortable
// column shows a faint up-down mark while its header is hovered. Decorative
// (`aria-hidden`): the header cell's `aria-sort` says it. Nothing without
// sorting() installed, or on a column that does not sort. Put it in the
// header cell's Label, after its Title. The sort itself is the package's:
// a click, Enter or Space on the header cell (Ctrl or ⌘ adds a column).
const props = defineProps<{
    /** The header cell it shows the sort of. */
    cell: HeaderCellInfo<TRow>;
    class?: HTMLAttributes["class"];
}>();

const { model } = useDataGrid<TRow>();
const header = useHeaderCell<TRow>(() => props.cell);
const view = useGridView<TRow>();
const state = computed(() => header.state.value);
const shown = computed(
    () => installed(model, "sorting") && state.value.sortable,
);
const multi = computed(() => sortColumnsOf(view.value).length > 1);
const arrow = computed(() =>
    state.value.sortDirection === "ascending"
        ? ArrowUpIcon
        : state.value.sortDirection === "descending"
          ? ArrowDownIcon
          : ArrowUpDownIcon,
);
</script>

<template>
    <span
        v-if="shown"
        data-slot="data-grid-sort-indicator"
        :data-sort="state.sortDirection"
        aria-hidden="true"
        :class="cn(sheet.sortIndicator(), props.class)"
    >
        <component :is="arrow" />
        <span v-if="multi && state.sortPriority !== undefined" :class="sheet.sortPriority()">{{ state.sortPriority }}</span>
    </span>
</template>
