<script setup lang="ts">
import { ColorSlider as ColorSliderPrimitive } from "@fragiola/primitives-vue/color-slider";
import type { AsProp } from "@fragiola/primitives-vue/render";
import type { HTMLAttributes } from "vue";
import { Text } from "#/atoms/text";
import { field } from "#/families/field";
import { cn } from "#/lib/cn";

// Label → Text.Label through `as` (React's `render={<Text.Label />}`): the
// field's label type; it names the group and the thumb.
const props = defineProps<{ as?: AsProp; class?: HTMLAttributes["class"] }>();
</script>

<template>
    <ColorSliderPrimitive.Label
        data-slot="color-slider-label"
        :as="props.as ?? Text.Label"
        :class="cn(field.label(), props.class)"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </ColorSliderPrimitive.Label>
</template>
