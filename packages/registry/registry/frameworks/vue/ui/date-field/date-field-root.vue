<script setup lang="ts">
import { DateField as DateFieldPrimitive } from "@fragiola/primitives-vue/date-field";
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";
import { segmentParts } from "./segment-parts";

// Root — the control's area inside the row (`field.body`); renders the
// hidden input. `v-model:value`, `granularity`, `min`, `max`,
// `is-date-unavailable` and `name` fall through to Fragiola Primitives'
// DateField.Root. An invalid value carries `data-invalid`, so the segments
// turn `palette-danger` by inheritance.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <DateFieldPrimitive.Root data-slot="date-field" :class="cn(segmentParts.rootClass(), props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </DateFieldPrimitive.Root>
</template>
