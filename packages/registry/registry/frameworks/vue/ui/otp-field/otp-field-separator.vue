<script setup lang="ts">
import { Separator as SeparatorPrimitive } from "@fragiola/primitives-vue/separator";
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// Separator — Fragiola Primitives' OTPField has none, so the part is its
// Separator, vertical: a short `line` dash between two groups of slots.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <SeparatorPrimitive
        data-slot="otp-field-separator"
        orientation="vertical"
        :class="cn('h-0.5 w-2.5 shrink-0 rounded-full bg-palette-line', props.class)"
    />
</template>
