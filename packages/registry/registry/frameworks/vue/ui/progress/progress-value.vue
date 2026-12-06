<script setup lang="ts">
import { Progress as ProgressPrimitive } from "@fragiola/primitives-vue/progress";
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// Value — the formatted value, secondary text. Its default slot gets
// `formattedValue`, `value` and `state` from the primitive.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <ProgressPrimitive.Value
        data-slot="progress-value"
        :class="cn('text-sm text-palette-accent/85', props.class)"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </ProgressPrimitive.Value>
</template>
