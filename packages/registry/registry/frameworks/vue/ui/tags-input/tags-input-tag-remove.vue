<script setup lang="ts">
import { TagsInput as TagsInputPrimitive } from "@fragiola/primitives-vue/tags-input";
import { XIcon } from "@lucide/vue";
import type { HTMLAttributes } from "vue";
import { clickable } from "#/atoms/clickable";
import { chip } from "#/families/chip";
import { cn } from "#/lib/cn";

// TagRemove — a ghost square Clickable (`chip.remove`), an X by default;
// name it (`aria-label="Remove react"`).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <TagsInputPrimitive.TagRemove
        data-slot="tags-input-tag-remove"
        :class="cn(clickable({ variant: 'ghost', shape: 'square', size: 'xs' }), chip.remove(), props.class)"
    >
        <template v-if="$slots.render" #render="scope">
            <slot name="render" v-bind="scope" />
        </template>
        <slot><XIcon class="size-icon-xs" /></slot>
    </TagsInputPrimitive.TagRemove>
</template>
