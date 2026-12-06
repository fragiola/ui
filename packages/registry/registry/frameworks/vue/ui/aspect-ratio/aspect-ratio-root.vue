<script setup lang="ts">
import { AspectRatio as AspectRatioPrimitive } from "@fragiola/primitives-vue/aspect-ratio";
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// Aspect Ratio — keeps its content at `ratio` (width over height; `1` by
// default), which falls through to Fragiola Primitives' AspectRatio with
// `as` and the `#render` slot. It draws nothing and clips its content, so a
// `rounded-*` on it rounds the image inside.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <AspectRatioPrimitive
        data-slot="aspect-ratio"
        :class="cn('relative overflow-hidden', props.class)"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </AspectRatioPrimitive>
</template>
