<script setup lang="ts">
import { TagsInput as TagsInputPrimitive } from "@fragiola/primitives-vue/tags-input";
import type { HTMLAttributes } from "vue";
import { field } from "#/families/field";
import { cn } from "#/lib/cn";

// Input — the bare control (`field.control`), filling the rest of the line;
// name it (a `<label for>`, or `aria-labelledby`).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <TagsInputPrimitive.Input
        data-slot="tags-input-input"
        :class="cn(field.control(), 'w-auto min-w-20 flex-1 px-1.5 py-1', props.class)"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </TagsInputPrimitive.Input>
</template>
