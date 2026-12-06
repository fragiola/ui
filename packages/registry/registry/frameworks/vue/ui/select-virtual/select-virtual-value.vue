<script setup lang="ts">
import { Select as SelectPrimitive } from "@fragiola/primitives-vue/select-virtual";
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// Value — the chosen item's label, or the `placeholder` in secondary text.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <SelectPrimitive.Value
        data-slot="select-value"
        :class="cn('text-sm text-palette-accent data-placeholder:text-palette-accent/85', props.class)"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </SelectPrimitive.Value>
</template>
