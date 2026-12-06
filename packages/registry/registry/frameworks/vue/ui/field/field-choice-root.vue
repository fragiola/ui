<script setup lang="ts">
import { Field as FieldPrimitive } from "@fragiola/primitives-vue/field";
import type { AsProp } from "@fragiola/primitives-vue/render";
import type { HTMLAttributes } from "vue";
import { field } from "#/families/field";
import { cn } from "#/lib/cn";

// ChoiceRoot — row layout for checkable controls (checkbox, radio, switch):
// control on the left, label on the right. The same Fragiola Primitives
// Field.Root, with field.choiceRoot instead of field.root.
const props = defineProps<{ as?: AsProp; class?: HTMLAttributes["class"] }>();
</script>

<template>
    <FieldPrimitive.Root
        data-slot="field-choice-root"
        :as="props.as"
        :class="cn(field.choiceRoot(), props.class)"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </FieldPrimitive.Root>
</template>
