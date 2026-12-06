<script setup lang="ts">
import { TagsInput as TagsInputPrimitive } from "@fragiola/primitives-vue/tags-input";
import type { HTMLAttributes } from "vue";
import { chip } from "#/families/chip";
import { field } from "#/families/field";
import { cn } from "#/lib/cn";

// Control — the control's area (`field.body`), a wrapping row of the tags
// (`chip.group`) then the Input; a press focuses the Input.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <TagsInputPrimitive.Control
        data-slot="tags-input-control"
        :class="cn(field.body(), chip.group(), 'cursor-text px-1.5 py-1', props.class)"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </TagsInputPrimitive.Control>
</template>
