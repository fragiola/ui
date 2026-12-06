<script setup lang="ts">
import { ColorArea as ColorAreaPrimitive } from "@fragiola/primitives-vue/color-area";

// Input — one per axis (`axis="x"`, `axis="y"`), visually hidden by the
// primitive; name each one (`aria-label="Saturation"`).
const props = defineProps<{ axis: "x" | "y" }>();
</script>

<template>
    <ColorAreaPrimitive.Input data-slot="color-area-input" :axis="props.axis" />
</template>
