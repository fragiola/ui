<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { Input } from "#/atoms/fields";
import { cn } from "#/lib/cn";
import { Field } from "#/ui/field";

// Input — a field, not a restyled input. The row is the box (rule 3), so
// `class` lands on the row; every other attribute (`v-model:value`,
// `placeholder`, `aria-label`) is the input's. It keeps the field's own
// height, and steps aside in icon mode like the labels.
defineOptions({ inheritAttrs: false });
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <Field.Row data-slot="sidebar-input" :class="cn('group-data-[collapsible=icon]/sidebar:hidden', props.class)">
        <Field.Body>
            <Input v-bind="$attrs" />
        </Field.Body>
    </Field.Row>
</template>
