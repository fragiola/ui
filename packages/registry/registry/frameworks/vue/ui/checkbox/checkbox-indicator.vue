<script setup lang="ts">
import { Checkbox as CheckboxPrimitive } from "@fragiola/primitives-vue/checkbox";
import { CheckIcon, MinusIcon } from "@lucide/vue";
import type { HTMLAttributes } from "vue";
import { choice } from "#/families/choice";
import { cn } from "#/lib/cn";

// Indicator — the check, `size-icon-xs` with a heavier stroke so it reads at
// that size; the dash when the box is indeterminate.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <CheckboxPrimitive.Indicator data-slot="checkbox-indicator" :class="cn(choice.indicator(), props.class)">
        <CheckIcon class="size-icon-xs in-data-indeterminate:hidden" :stroke-width="3" />
        <MinusIcon class="hidden size-icon-xs in-data-indeterminate:block" :stroke-width="3" />
    </CheckboxPrimitive.Indicator>
</template>
