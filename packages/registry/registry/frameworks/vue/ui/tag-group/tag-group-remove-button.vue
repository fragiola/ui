<script setup lang="ts">
import { TagGroup as TagGroupPrimitive } from "@fragiola/primitives-vue/tag-group";
import { XIcon } from "@lucide/vue";
import type { HTMLAttributes } from "vue";
import { clickable } from "#/atoms/clickable";
import { chip } from "#/families/chip";
import { cn } from "#/lib/cn";

// RemoveButton — a ghost square Clickable (`chip.remove`), in the tag's
// colour, an X by default; name it (`aria-label="Remove Design"`).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <TagGroupPrimitive.RemoveButton
        data-slot="tag-group-remove-button"
        :class="cn(clickable({ variant: 'ghost', shape: 'square', size: 'xs' }), chip.remove(), props.class)"
    >
        <template v-if="$slots.render" #render="scope">
            <slot name="render" v-bind="scope" />
        </template>
        <slot><XIcon class="size-icon-xs" /></slot>
    </TagGroupPrimitive.RemoveButton>
</template>
