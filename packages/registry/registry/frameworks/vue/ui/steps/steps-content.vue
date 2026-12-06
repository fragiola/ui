<script setup lang="ts">
import { Steps as StepsPrimitive } from "@fragiola/primitives-vue/steps";
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// Content — the step's own content, shown while it is current.
const props = defineProps<{ index: number; class?: HTMLAttributes["class"] }>();
</script>

<template>
    <StepsPrimitive.Content data-slot="steps-content" :index="props.index" :class="cn('outline-none', props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </StepsPrimitive.Content>
</template>
