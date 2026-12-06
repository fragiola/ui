<script setup lang="ts">
import { Radio as RadioPrimitive } from "@fragiola/primitives-vue/radio";
import type { HTMLAttributes } from "vue";
import { choice } from "#/families/choice";
import { cn } from "#/lib/cn";

// Indicator — a dot in the mark's text colour (`base` on the `ring` fill)
// instead of a check icon.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <RadioPrimitive.Indicator data-slot="radio-indicator" :class="cn(choice.indicator(), 'size-full', props.class)">
        <span class="size-1.5 rounded-full bg-current" />
    </RadioPrimitive.Indicator>
</template>
