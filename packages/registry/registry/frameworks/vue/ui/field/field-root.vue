<script setup lang="ts">
import { Field as FieldPrimitive } from "@fragiola/primitives-vue/field";
import type { AsProp } from "@fragiola/primitives-vue/render";
import type { HTMLAttributes } from "vue";
import { field } from "#/families/field";
import { cn } from "#/lib/cn";

// Root — column: label, body, description, error. `name`, `disabled`,
// `invalid`, `validate` and `validation-mode` fall through to Fragiola
// Primitives' Field.Root, which emits `data-invalid` and `data-disabled`.
const props = defineProps<{ as?: AsProp; class?: HTMLAttributes["class"] }>();
</script>

<template>
    <FieldPrimitive.Root
        data-slot="field-root"
        :as="props.as"
        :class="cn(field.root(), props.class)"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </FieldPrimitive.Root>
</template>
