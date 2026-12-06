<script setup lang="ts">
import { Steps as StepsPrimitive } from "@fragiola/primitives-vue/steps";
import type { HTMLAttributes } from "vue";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";

// Trigger — the step's button (a step not reached yet is disabled).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <StepsPrimitive.Trigger data-slot="steps-trigger" :class="cn(foundation.focus(), foundation.disabled(), 'group/step flex shrink-0 items-start gap-3 rounded-md text-start', props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </StepsPrimitive.Trigger>
</template>
