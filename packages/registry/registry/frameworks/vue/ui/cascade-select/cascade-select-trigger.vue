<script setup lang="ts">
import { CascadeSelect as CascadeSelectPrimitive } from "@fragiola/primitives-vue/cascade-select";
import { ChevronDownIcon } from "@lucide/vue";
import type { HTMLAttributes } from "vue";
import { field } from "#/families/field";
import { cn } from "#/lib/cn";

// Trigger — a field row (`field.row`) with the chevron, as Select's.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <CascadeSelectPrimitive.Trigger
        data-slot="cascade-select-trigger"
        :class="cn(field.row(), 'field-control flex-row items-center justify-between gap-2 px-3 py-2', props.class)"
    >
        <slot />
        <ChevronDownIcon class="size-icon shrink-0 text-palette-accent/85" />
    </CascadeSelectPrimitive.Trigger>
</template>
