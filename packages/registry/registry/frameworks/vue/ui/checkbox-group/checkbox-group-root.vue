<script setup lang="ts">
import { CheckboxGroup as CheckboxGroupPrimitive } from "@fragiola/primitives-vue/checkbox-group";
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// CheckboxGroup — the root directly (not a namespace), a column like
// RadioGroup's. `v-model:value` (the checked values), `all-values` (for a
// `parent` checkbox) and `disabled` fall through to Fragiola Primitives'
// CheckboxGroup.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <CheckboxGroupPrimitive data-slot="checkbox-group" :class="cn('flex flex-col gap-2', props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </CheckboxGroupPrimitive>
</template>
