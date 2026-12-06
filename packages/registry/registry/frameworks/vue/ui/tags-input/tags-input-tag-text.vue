<script setup lang="ts">
import { TagsInput as TagsInputPrimitive } from "@fragiola/primitives-vue/tags-input";
import type { HTMLAttributes } from "vue";

import { cn } from "#/lib/cn";

// TagText — the tag's text, truncated.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <TagsInputPrimitive.TagText
        data-slot="tags-input-tag-text"
        :class="cn('truncate', props.class)"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </TagsInputPrimitive.TagText>
</template>
