<script setup lang="ts">
import { TagsInput as TagsInputPrimitive } from "@fragiola/primitives-vue/tags-input";
import type { HTMLAttributes } from "vue";
import { chip } from "#/families/chip";
import { cn } from "#/lib/cn";

// Tag — one chip (`chip.item`), at its `index` (declared: the primitive
// requires it); it takes the focus.
const props = defineProps<{ index: number; class?: HTMLAttributes["class"] }>();
</script>

<template>
    <TagsInputPrimitive.Tag
        data-slot="tags-input-tag"
        :index="props.index"
        :class="cn(chip.item(), props.class)"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </TagsInputPrimitive.Tag>
</template>
