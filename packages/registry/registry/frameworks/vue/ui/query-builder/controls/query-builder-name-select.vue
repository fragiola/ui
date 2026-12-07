<script setup lang="ts">
import type { ControlResult } from "@fragiola/query-builder-vue";
import { computed, type HTMLAttributes } from "vue";
import { query } from "#/families/query";
import { cn } from "#/lib/cn";
import { Select } from "#/ui/select";

// NameSelect — one of a few names, in words: the select every control here
// is. Not exported (React's is a function of selects.tsx).
const props = defineProps<{
    /** The part hook's props: its attributes and `disabled`. */
    control: ControlResult<unknown, unknown>["props"]["value"];
    value: string;
    names: readonly string[];
    label: (name: string) => string;
    ariaLabel?: string;
    class?: HTMLAttributes["class"];
}>();

const emit = defineEmits<{ change: [name: string] }>();

const items = computed(() =>
    props.names.map((name) => ({ value: name, label: props.label(name) })),
);

function onValueChange(next: unknown) {
    if (typeof next === "string") emit("change", next);
}
</script>

<template>
    <Select.Root :items="items" :value="props.value" :disabled="props.control.disabled" @update:value="onValueChange">
        <Select.Trigger v-bind="props.control" :aria-label="props.ariaLabel" :class="cn(query.select(), props.class)">
            <Select.Value />
        </Select.Trigger>
        <Select.Content>
            <Select.Item v-for="item in items" :key="item.value" :value="item.value">{{ item.label }}</Select.Item>
        </Select.Content>
    </Select.Root>
</template>
