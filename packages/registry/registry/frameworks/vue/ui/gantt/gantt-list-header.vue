<script setup lang="ts">
import { computed, type HTMLAttributes } from "vue";
import { timeline } from "#/families/timeline";
import { cn } from "#/lib/cn";

// ListHeader — a list column's header in the top scale row
// (`role="columnheader"`): sticky at the inline start over the scale cells,
// as wide as its column and, after the name, sticking after the columns
// before it — as the Cells do. `column` is the list column it heads: 0, the
// name (the default), 1, … A `style` of the app's goes over the offset.
const props = withDefaults(
    defineProps<{
        column?: number;
        class?: HTMLAttributes["class"];
    }>(),
    { column: 0 },
);

const offset = computed(() =>
    props.column === 0
        ? undefined
        : {
              insetInlineStart: `calc(var(--gantt-name) + ${props.column - 1} * var(--gantt-column))`,
          },
);
</script>

<template>
    <!-- a header cell of the treegrid's header row; the roving focus is on its rows' cells -->
    <div
        role="columnheader"
        data-slot="gantt-list-header"
        :class="cn(timeline.listHeader(), props.column === 0 && timeline.listHeaderName(), props.class)"
        :style="offset"
    >
        <slot />
    </div>
</template>
