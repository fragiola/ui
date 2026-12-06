<script setup lang="ts">
import { Fieldset as FieldsetPrimitive } from "@fragiola/primitives-vue/fieldset";
import type { AsProp } from "@fragiola/primitives-vue/render";
import type { HTMLAttributes } from "vue";
import { field } from "#/families/field";
import { cn } from "#/lib/cn";

// Legend — the group's name, read like the name of one field: a label
// (`field.label`) at the label's size.
const props = defineProps<{ as?: AsProp; class?: HTMLAttributes["class"] }>();
</script>

<template>
    <FieldsetPrimitive.Legend
        data-slot="fieldset-legend"
        :as="props.as"
        :class="cn(field.label(), 'text-sm', props.class)"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </FieldsetPrimitive.Legend>
</template>
