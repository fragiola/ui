<script setup lang="ts">
import { TagsInput as TagsInputPrimitive } from "@fragiola/primitives-vue/tags-input";
import { XIcon } from "@lucide/vue";
import type { HTMLAttributes } from "vue";
import { clickable } from "#/atoms/clickable";
import { cn } from "#/lib/cn";

// ClearTrigger — a small ghost Clickable at the inline end, an X by
// default, hidden while there is nothing to clear; name it (`aria-label`).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <TagsInputPrimitive.ClearTrigger
        data-slot="tags-input-clear-trigger"
        :class="
            cn(
                clickable({ variant: 'ghost', shape: 'square', size: 'sm' }),
                'me-0.5 shrink-0 text-palette-accent/85',
                props.class,
            )
        "
    >
        <template v-if="$slots.render" #render="scope">
            <slot name="render" v-bind="scope" />
        </template>
        <slot><XIcon /></slot>
    </TagsInputPrimitive.ClearTrigger>
</template>
