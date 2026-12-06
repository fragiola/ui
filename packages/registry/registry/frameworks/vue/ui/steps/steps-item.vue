<script setup lang="ts">
import { Steps as StepsPrimitive } from "@fragiola/primitives-vue/steps";
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// Item — one step (`index`); the current one carries aria-current="step".
const props = defineProps<{ index: number; class?: HTMLAttributes["class"] }>();
</script>

<template>
    <StepsPrimitive.Item data-slot="steps-item" :index="props.index" :class="cn('relative flex flex-1 items-center gap-3 last:flex-none data-[orientation=vertical]:flex-none data-[orientation=vertical]:items-start data-[orientation=vertical]:pb-6 data-[orientation=vertical]:last:pb-0', props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </StepsPrimitive.Item>
</template>
