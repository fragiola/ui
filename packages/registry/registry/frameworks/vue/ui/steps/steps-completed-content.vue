<script setup lang="ts">
import { Steps as StepsPrimitive } from "@fragiola/primitives-vue/steps";
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// CompletedContent — what shows once every step is done.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <StepsPrimitive.CompletedContent data-slot="steps-completed-content" :class="cn(props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </StepsPrimitive.CompletedContent>
</template>
