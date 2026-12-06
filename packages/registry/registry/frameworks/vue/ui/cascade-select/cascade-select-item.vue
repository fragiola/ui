<script setup lang="ts">
import { CascadeSelect as CascadeSelectPrimitive } from "@fragiola/primitives-vue/cascade-select";
import { CheckIcon, ChevronRightIcon } from "@lucide/vue";
import type { HTMLAttributes } from "vue";
import { menu } from "#/families/menu";
import { cn } from "#/lib/cn";

// Item — `menu.selectableItem`: highlighted, the chosen path
// (`data-selected`) and an open parent (`data-expanded`) are lit; a parent
// shows a chevron at the inline end (mirrored in RTL), a chosen leaf the
// check.
const props = defineProps<{ value: string; class?: HTMLAttributes["class"] }>();
</script>

<template>
    <CascadeSelectPrimitive.Item
        data-slot="cascade-select-item"
        :value="props.value"
        :class="cn(menu.selectableItem(), 'data-expanded:bg-palette-soft data-expanded:text-palette-contrast', props.class)"
    >
        <CascadeSelectPrimitive.ItemIndicator
            data-slot="cascade-select-item-indicator"
            :class="cn(menu.itemIndicator(), 'in-data-has-children:hidden')"
        >
            <CheckIcon />
        </CascadeSelectPrimitive.ItemIndicator>
        <slot />
        <ChevronRightIcon
            aria-hidden="true"
            class="absolute inset-e-2 hidden text-palette-accent/85 in-data-has-children:block rtl:rotate-180"
        />
    </CascadeSelectPrimitive.Item>
</template>
