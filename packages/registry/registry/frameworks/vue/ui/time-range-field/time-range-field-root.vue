<script setup lang="ts">
import { TimeRangeField as TimeRangeFieldPrimitive } from "@fragiola/primitives-vue/time-range-field";
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";
import { segmentParts } from "#/ui/date-field";

// Root — the control's area holding both ends; `v-model:value`, `min`,
// `max` and `hour-cycle` fall through to Fragiola Primitives'
// TimeRangeField.Root.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <TimeRangeFieldPrimitive.Root
        data-slot="time-range-field"
        :class="cn(segmentParts.rootClass(), props.class)"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </TimeRangeFieldPrimitive.Root>
</template>
