<script setup lang="ts">
import { ColorSwatch as ColorSwatchPrimitive } from "@fragiola/primitives-vue/color-swatch";
import type { HTMLAttributes } from "vue";
import { color } from "#/families/color";
import { cn } from "#/lib/cn";

// The tile: the `color` family's `swatch`, the primitive's
// `--color-swatch-color` (the colour, never a palette role) over the
// checkerboard, with the edge's hairline. `color` and every other attribute
// fall through to Fragiola Primitives' ColorSwatch.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <ColorSwatchPrimitive data-slot="color-swatch" :class="cn(color.swatch(), props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </ColorSwatchPrimitive>
</template>
