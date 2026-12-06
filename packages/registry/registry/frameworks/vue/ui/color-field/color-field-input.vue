<script setup lang="ts">
import { ColorField as ColorFieldPrimitive } from "@fragiola/primitives-vue/color-field";
import type { HTMLAttributes } from "vue";
import { field } from "#/families/field";
import { cn } from "#/lib/cn";

// Input — the bare control, `field.control` (the marker, the type, the
// padding); its digits tabular.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <ColorFieldPrimitive.Input
        data-slot="color-field-input"
        :class="cn(field.control(), 'self-stretch tabular-nums', props.class)"
    />
</template>
