<script setup lang="ts">
import type { SelectItemData } from "@fragiola/primitives-vue/select";
import { Select as SelectPrimitive } from "@fragiola/primitives-vue/select";
import { computed } from "vue";

// Root — holds the select's state (`v-model:value`, `v-model:open`); every
// other prop falls through to Fragiola Primitives' Select.Root. `items` takes
// a list of `{ value, label }` or, as React's on Base UI, a map of value to
// label, so the trigger shows the chosen item's label while the list is
// closed.
type SelectItems = readonly SelectItemData[] | Readonly<Record<string, string>>;

const props = defineProps<{ items?: SelectItems }>();

const items = computed(() => {
    const value = props.items;
    if (value === undefined || Array.isArray(value)) {
        return value as readonly SelectItemData[] | undefined;
    }
    return Object.entries(value).map(([key, label]) => ({
        value: key,
        label: label as string,
    }));
});
</script>

<template>
    <SelectPrimitive.Root data-slot="select" :items="items">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </SelectPrimitive.Root>
</template>
