<script setup lang="ts">
import { Progress as ProgressPrimitive } from "@fragiola/primitives-vue/progress";
import type { HTMLAttributes } from "vue";
import { track } from "#/families/track";
import { cn } from "#/lib/cn";

// Indicator — the fill. `inset-block-0` spans the rail's height.
// Determinate: the primitive sets `inset-inline-start: 0` and
// `width: <percent>%` inline (logical, so it inverts under RTL).
// Indeterminate: the keyframes drive the position, stilled under
// prefers-reduced-motion.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <ProgressPrimitive.Indicator
        data-slot="progress-indicator"
        :class="
            cn(
                track.fill(),
                'inset-block-0',
                'data-[indeterminate]:animate-progress-indeterminate data-[indeterminate]:w-1/3',
                'motion-reduce:data-[indeterminate]:animate-none',
                props.class,
            )
        "
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </ProgressPrimitive.Indicator>
</template>
