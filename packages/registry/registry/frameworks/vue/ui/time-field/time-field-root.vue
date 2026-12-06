<script setup lang="ts">
import { TimeField as TimeFieldPrimitive } from "@fragiola/primitives-vue/time-field";
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";
import { segmentParts } from "#/ui/date-field";

// Root — DateField's control area; `v-model:value` (a `PlainTime`),
// `granularity`, `hour-cycle`, `min` and `max` fall through to Fragiola
// Primitives' TimeField.Root.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <TimeFieldPrimitive.Root data-slot="time-field" :class="cn(segmentParts.rootClass(), props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </TimeFieldPrimitive.Root>
</template>
