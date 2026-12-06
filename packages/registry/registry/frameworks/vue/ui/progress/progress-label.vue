<script setup lang="ts">
import { Progress as ProgressPrimitive } from "@fragiola/primitives-vue/progress";
import type { AsProp } from "@fragiola/primitives-vue/render";
import type { HTMLAttributes } from "vue";
import { Text } from "#/atoms/text";
import { field } from "#/families/field";
import { cn } from "#/lib/cn";

// Label → Text.Label through `as` (React's `render={<Text.Label />}`):
// field.label brings only palette and state, Text.Label the typography, as
// Field.Label and Slider.Label.
const props = defineProps<{ as?: AsProp; class?: HTMLAttributes["class"] }>();
</script>

<template>
    <ProgressPrimitive.Label
        data-slot="progress-label"
        :as="props.as ?? Text.Label"
        :class="cn(field.label(), props.class)"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </ProgressPrimitive.Label>
</template>
