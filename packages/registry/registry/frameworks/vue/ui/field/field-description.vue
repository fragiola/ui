<script setup lang="ts">
import { Field as FieldPrimitive } from "@fragiola/primitives-vue/field";
import type { AsProp } from "@fragiola/primitives-vue/render";
import type { HTMLAttributes } from "vue";
import { Text } from "#/atoms/text";
import { field } from "#/families/field";
import { cn } from "#/lib/cn";

// Description → Text.Paragraph through `as`. field.description brings only
// palette and state; Fragiola Primitives lists its id in the control's
// `aria-describedby`.
const props = defineProps<{ as?: AsProp; class?: HTMLAttributes["class"] }>();
</script>

<template>
    <FieldPrimitive.Description
        data-slot="field-description"
        :as="props.as ?? Text.Paragraph"
        :class="cn(field.description(), props.class)"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </FieldPrimitive.Description>
</template>
