<script setup lang="ts">
import { TagGroup as TagGroupPrimitive } from "@fragiola/primitives-vue/tag-group";
import type { HTMLAttributes } from "vue";
import { field } from "#/families/field";
import { cn } from "#/lib/cn";

// Label — names the List (`field.label`'s type).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <TagGroupPrimitive.Label
        data-slot="tag-group-label"
        :class="cn(field.label(), 'text-sm', props.class)"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </TagGroupPrimitive.Label>
</template>
