<script setup lang="ts">
import { TagGroup as TagGroupPrimitive } from "@fragiola/primitives-vue/tag-group";
import type { HTMLAttributes } from "vue";

import { cn } from "#/lib/cn";

// TagCell — the tag's one `gridcell`: its content and RemoveButton in a row.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <TagGroupPrimitive.TagCell
        data-slot="tag-group-tag-cell"
        :class="cn('inline-flex min-w-0 items-center gap-1', props.class)"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </TagGroupPrimitive.TagCell>
</template>
