<script setup lang="ts">
import { Radio as RadioPrimitive } from "@fragiola/primitives-vue/radio";
import type { HTMLAttributes } from "vue";
import { choice } from "#/families/choice";
import { cn } from "#/lib/cn";

// Root — the checkbox's box made an intrinsic circle (`rounded-full`).
// `value` (declared: the primitive requires it) and `disabled` reach
// Fragiola Primitives' Radio.Root.
const props = defineProps<{ value: string; class?: HTMLAttributes["class"] }>();
</script>

<template>
    <RadioPrimitive.Root data-slot="radio"
        :value="props.value" :class="cn(choice.mark(), 'rounded-full', props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </RadioPrimitive.Root>
</template>
