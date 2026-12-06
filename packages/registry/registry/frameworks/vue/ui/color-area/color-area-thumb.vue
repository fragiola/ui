<script setup lang="ts">
import { ColorArea as ColorAreaPrimitive } from "@fragiola/primitives-vue/color-area";
import type { HTMLAttributes } from "vue";
import { color } from "#/families/color";
import { cn } from "#/lib/cn";

// Thumb — the knob with the colour inside, `focusNested` (the focus is an
// Input inside it).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <ColorAreaPrimitive.Thumb data-slot="color-area-thumb" :class="cn(color.areaThumb(), props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </ColorAreaPrimitive.Thumb>
</template>
