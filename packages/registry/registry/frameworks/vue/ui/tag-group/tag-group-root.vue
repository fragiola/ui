<script setup lang="ts">
import { TagGroup as TagGroupPrimitive } from "@fragiola/primitives-vue/tag-group";
import type { HTMLAttributes } from "vue";

import { cn } from "#/lib/cn";

// Root — a column: the Label above the List. `selection-mode`,
// `v-model:value`, `disabled-keys` and the `@remove` listener (the tags
// are removable only with one) fall through to Fragiola Primitives'
// TagGroup.Root.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <TagGroupPrimitive.Root
        data-slot="tag-group"
        :class="cn('flex flex-col gap-2', props.class)"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </TagGroupPrimitive.Root>
</template>
