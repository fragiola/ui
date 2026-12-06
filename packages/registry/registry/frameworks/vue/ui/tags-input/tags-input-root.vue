<script setup lang="ts">
import { TagsInput as TagsInputPrimitive } from "@fragiola/primitives-vue/tags-input";
import type { RenderSlotProps } from "@fragiola/primitives-vue/render";
import type { HTMLAttributes } from "vue";
import { field } from "#/families/field";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";

// Root — the box itself (`field.row`): it holds the Control and the
// ClearTrigger, rings when the Input has the focus, and is dimmed when
// disabled. `v-model:value`, `v-model:input-value`, `max`, `validate`,
// `editable`, `name`... fall through to Fragiola Primitives'
// TagsInput.Root; its default slot gets `value`, the tags.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
defineSlots<{
    default?: (scope: { value: readonly string[] }) => unknown;
    render?: (scope: RenderSlotProps<unknown>) => unknown;
}>();
</script>

<template>
    <TagsInputPrimitive.Root
        data-slot="tags-input"
        :class="cn(field.row(), foundation.disabled(), 'items-center', props.class)"
    >
        <template v-if="$slots.render" #render="scope">
            <slot name="render" v-bind="scope" />
        </template>
        <template #default="scope">
            <slot v-bind="scope" />
        </template>
    </TagsInputPrimitive.Root>
</template>
