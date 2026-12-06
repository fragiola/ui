<script setup lang="ts">
import { Field as FieldPrimitive } from "@fragiola/primitives-vue/field";
import type { AsProp } from "@fragiola/primitives-vue/render";
import type { HTMLAttributes } from "vue";
import { Text } from "#/atoms/text";
import { field } from "#/families/field";
import { cn } from "#/lib/cn";

// Error → Text.Error through `as`. `match` (a ValidityState key, a
// function of the validity, or `true`) falls through to Fragiola
// Primitives' Field.Error, which shows it; `data-invalid` on the Root turns
// the field palette-danger.
const props = defineProps<{ as?: AsProp; class?: HTMLAttributes["class"] }>();
</script>

<template>
    <FieldPrimitive.Error
        data-slot="field-error"
        :as="props.as ?? Text.Error"
        :class="cn(field.error(), props.class)"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </FieldPrimitive.Error>
</template>
