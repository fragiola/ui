<script setup lang="ts">
import { Steps as StepsPrimitive } from "@fragiola/primitives-vue/steps";
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// List — the `ol` of steps, a row or (vertical) a column.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <StepsPrimitive.List data-slot="steps-list" :class="cn('flex w-full items-start gap-3 data-[orientation=vertical]:flex-col data-[orientation=vertical]:gap-0', props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </StepsPrimitive.List>
</template>
