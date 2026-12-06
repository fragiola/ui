<script setup lang="ts">
import { ColorArea as ColorAreaPrimitive } from "@fragiola/primitives-vue/color-area";
import type { HTMLAttributes } from "vue";
import { color } from "#/families/color";
import { cn } from "#/lib/cn";

// Root — the area: the primitive's background layers (the colour being
// picked, never a palette role) with the edge's hairline. Name it
// (`aria-label`, the area is a `group`); `v-model:value`, `x-channel` and
// `y-channel` fall through to Fragiola Primitives' ColorArea.Root.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <ColorAreaPrimitive.Root data-slot="color-area" :class="cn(color.area(), props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </ColorAreaPrimitive.Root>
</template>
