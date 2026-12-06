<script setup lang="ts">
import { ColorField as ColorFieldPrimitive } from "@fragiola/primitives-vue/color-field";
import type { HTMLAttributes } from "vue";
import { field } from "#/families/field";
import { cn } from "#/lib/cn";

// Root — the control's area, `field.body`; renders the hidden input.
// `v-model:value`, `channel` and `name` fall through to Fragiola Primitives'
// ColorField.Root.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <ColorFieldPrimitive.Root data-slot="color-field" :class="cn(field.body(), 'items-center', props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </ColorFieldPrimitive.Root>
</template>
