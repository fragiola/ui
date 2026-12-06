<script setup lang="ts">
import { DateRangeField as DateRangeFieldPrimitive } from "@fragiola/primitives-vue/date-range-field";
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";
import { segmentParts } from "#/ui/date-field";

// Root — the control's area holding both ends; `v-model:value` (`{ start,
// end }`), `min`, `max` and `name` fall through to Fragiola Primitives'
// DateRangeField.Root.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <DateRangeFieldPrimitive.Root
        data-slot="date-range-field"
        :class="cn(segmentParts.rootClass(), props.class)"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </DateRangeFieldPrimitive.Root>
</template>
