<script setup lang="ts">
import { RadioGroup as RadioGroupPrimitive } from "@fragiola/primitives-vue/radio-group";
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// RadioGroup — the root directly (not a namespace): a column holding the
// shared state. `v-model:value` (the checked value), `disabled` and `name`
// fall through to Fragiola Primitives' RadioGroup.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <RadioGroupPrimitive data-slot="radio-group" :class="cn('flex flex-col gap-2', props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </RadioGroupPrimitive>
</template>
