<script setup lang="ts">
import { TagGroup as TagGroupPrimitive } from "@fragiola/primitives-vue/tag-group";
import type { HTMLAttributes } from "vue";
import { chip } from "#/families/chip";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";

// List — the `grid`, a wrapping row of tags (`chip.group`); it takes the
// focus once the last tag is removed.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <TagGroupPrimitive.List
        data-slot="tag-group-list"
        :class="cn(chip.group(), foundation.focus(), 'rounded-md', props.class)"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </TagGroupPrimitive.List>
</template>
