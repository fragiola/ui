<script setup lang="ts">
import type { HeaderCellState } from "@fragiola/pivot-table-vue";
import type { HTMLAttributes } from "vue";
import { pivot } from "#/families/pivot";
import { cn } from "#/lib/cn";
import PivotTableGroupToggle from "./pivot-table-group-toggle.vue";

// Toggle — a group header's collapse toggle, on the registry's Clickable:
// wired by the package's `useGroupToggle` (`aria-expanded`, `data-expanded`
// / `data-collapsed`, no tab stop of its own — the table's one stop reaches
// it through its header cell, Enter or Space there — and the click that
// runs `group.toggle`). The tree's chevron, turned while expanded.
//
// Give it the header cell's state (HeaderCell's default slot gets it) and
// the header's label, which names it: "Collapse Europe", "Expand Europe" —
// or an `aria-label` of your own. On a row header that is no group it keeps
// the toggle's room, invisible, so labels line up; on a column header that
// is no group it renders nothing. Other attributes go to the button.
defineOptions({ inheritAttrs: false });
const props = defineProps<{
    /** The header cell's state. */
    header: HeaderCellState;
    /** The header's label, which names the toggle. */
    label: string;
    class?: HTMLAttributes["class"];
}>();
</script>

<template>
    <PivotTableGroupToggle
        v-if="props.header.group"
        v-bind="$attrs"
        :header="props.header"
        :label="props.label"
        :class="props.class"
    />
    <span v-else-if="props.header.axis === 'rows'" aria-hidden="true" :class="cn(pivot.toggleSpace(), props.class)" />
</template>
