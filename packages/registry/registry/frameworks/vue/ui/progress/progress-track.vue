<script setup lang="ts">
import { Progress as ProgressPrimitive } from "@fragiola/primitives-vue/progress";
import type { HTMLAttributes } from "vue";
import { track } from "#/families/track";
import { cn } from "#/lib/cn";

// Track — the rail, the `track` family's (the slider's).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <ProgressPrimitive.Track
        data-slot="progress-track"
        :class="cn(track.rail(), 'overflow-hidden', props.class)"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </ProgressPrimitive.Track>
</template>
