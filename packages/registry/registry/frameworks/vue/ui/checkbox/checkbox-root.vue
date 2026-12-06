<script setup lang="ts">
import { Checkbox as CheckboxPrimitive } from "@fragiola/primitives-vue/checkbox";
import type { HTMLAttributes } from "vue";
import { choice } from "#/families/choice";
import { cn } from "#/lib/cn";

// Root — the box, the choice family's `mark`. `v-model:checked`,
// `indeterminate`, `disabled`, `value` and `parent` (in a CheckboxGroup)
// fall through to Fragiola Primitives' Checkbox.Root.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <CheckboxPrimitive.Root data-slot="checkbox" :class="cn(choice.mark(), props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </CheckboxPrimitive.Root>
</template>
