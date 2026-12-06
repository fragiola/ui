<script setup lang="ts">
import { Select as SelectPrimitive } from "@fragiola/primitives-vue/select-virtual";
import { ChevronDownIcon } from "@lucide/vue";
import type { HTMLAttributes } from "vue";
import { field } from "#/families/field";
import { cn } from "#/lib/cn";

// Trigger — IS a field row: the box (border, background, focus ring) comes
// from field.row, the layout (flex-row, padding) is the trigger's own.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <SelectPrimitive.Trigger
        data-slot="select-trigger"
        :class="cn(field.row(), 'field-control flex-row items-center justify-between px-3 py-2', props.class)"
    >
        <template v-if="$slots.render" #render="scope">
            <slot name="render" v-bind="scope" />
        </template>
        <template #default="scope">
            <slot v-bind="scope ?? {}" />
            <ChevronDownIcon class="size-icon text-palette-accent/85" />
        </template>
    </SelectPrimitive.Trigger>
</template>
