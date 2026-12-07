<script setup lang="ts">
import { type HeaderCellState, useGroupToggle } from "@fragiola/pivot-table-vue";
import { ChevronRightIcon } from "@lucide/vue";
import { computed, type HTMLAttributes, useAttrs } from "vue";
import { Clickable } from "#/atoms/clickable";
import { pivot } from "#/families/pivot";
import { cn } from "#/lib/cn";

// A group's toggle (Toggle's, when its header is a group): the composable
// is called only for a group, as React's GroupToggle. The consumer's
// attributes go first, the toggle's own (its ARIA, `data-*`, its click)
// over them.
defineOptions({ inheritAttrs: false });
const props = defineProps<{
    header: HeaderCellState;
    label: string;
    class?: HTMLAttributes["class"];
}>();
const attrs = useAttrs();
const toggle = useGroupToggle(() => props.header);
const bound = computed(() => ({ ...attrs, ...toggle.props.value }));
const verb = computed(() => (toggle.state.value.collapsed ? "Expand" : "Collapse"));
</script>

<template>
    <Clickable.Button
        variant="icon"
        shape="square"
        size="xs"
        :aria-label="`${verb} ${props.label}`"
        :class="cn(pivot.toggle(), props.class)"
        v-bind="bound"
    >
        <ChevronRightIcon aria-hidden="true" />
    </Clickable.Button>
</template>
