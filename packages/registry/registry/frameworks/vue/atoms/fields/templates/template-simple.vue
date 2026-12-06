<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import Input from "#/atoms/fields/fields-input.vue";
import { field } from "#/families/field";
import { cn } from "#/lib/cn";
import { Field } from "#/ui/field";

// Input.Template.Simple — the tightest case, in Vue (React's:
// atoms/fields/templates/simple.tsx, which states its three rules: no style
// of its own, no appearance props, one class going to the body). Seven
// props: label, description, error, required, inset, addon, class. The
// input's own attributes (`v-model:value`, name, placeholder, type...) fall
// through to the Input.
//
// Text goes in the props; richer content (an icon in an inset) in the slot
// of the same name, Vue's idiom for a React node: `#label`, `#description`,
// `#error`, `#inset-start`, `#inset-end`, `#addon-inline-start`,
// `#addon-inline-end`, `#addon-block-start`, `#addon-block-end`.
// The class goes to Field.Body (which merges it over field.body() with cn).
defineOptions({ inheritAttrs: false });

const props = defineProps<{
    label?: string;
    description?: string;
    error?: string;
    required?: boolean;
    inset?: { start?: string; end?: string };
    addon?: {
        inline?: { start?: string; end?: string };
        block?: { start?: string; end?: string };
    };
    class?: HTMLAttributes["class"];
}>();
</script>

<template>
    <Field.Root>
        <Field.Label v-if="props.label || $slots.label">
            <slot name="label">{{ props.label }}</slot>
            <span v-if="props.required" aria-hidden="true">*</span>
        </Field.Label>
        <Field.Row>
            <Field.Addon v-if="props.addon?.block?.start || $slots['addon-block-start']" side="block-start">
                <slot name="addon-block-start">{{ props.addon?.block?.start }}</slot>
            </Field.Addon>
            <Field.Addon v-if="props.addon?.inline?.start || $slots['addon-inline-start']" side="inline-start">
                <slot name="addon-inline-start">{{ props.addon?.inline?.start }}</slot>
            </Field.Addon>

            <Field.Body :class="cn(props.class)">
                <span v-if="props.inset?.start || $slots['inset-start']" :class="field.inset()">
                    <slot name="inset-start">{{ props.inset?.start }}</slot>
                </span>
                <Input v-bind="$attrs" :required="props.required" />
                <span v-if="props.inset?.end || $slots['inset-end']" :class="field.inset()">
                    <slot name="inset-end">{{ props.inset?.end }}</slot>
                </span>
            </Field.Body>

            <Field.Addon v-if="props.addon?.inline?.end || $slots['addon-inline-end']" side="inline-end">
                <slot name="addon-inline-end">{{ props.addon?.inline?.end }}</slot>
            </Field.Addon>
            <Field.Addon v-if="props.addon?.block?.end || $slots['addon-block-end']" side="block-end">
                <slot name="addon-block-end">{{ props.addon?.block?.end }}</slot>
            </Field.Addon>
        </Field.Row>
        <Field.Description v-if="props.description || $slots.description">
            <slot name="description">{{ props.description }}</slot>
        </Field.Description>
        <Field.Error v-if="props.error || $slots.error">
            <slot name="error">{{ props.error }}</slot>
        </Field.Error>
    </Field.Root>
</template>
