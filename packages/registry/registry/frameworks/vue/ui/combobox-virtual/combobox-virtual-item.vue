<script setup lang="ts">
import { Combobox as ComboboxPrimitive } from "@fragiola/primitives-vue/combobox-virtual";
import { CheckIcon } from "@lucide/vue";
import type { HTMLAttributes } from "vue";
import { menu } from "#/families/menu";
import { cn } from "#/lib/cn";

// Item — an option with room for the check on the end side
// (`menu.selectableItem`); the check is `menu.itemIndicator`, shown while
// the item is selected.
// `value` is the item (required by the primitive); `disabled` falls through.
const props = defineProps<{ value: unknown; class?: HTMLAttributes["class"] }>();
</script>

<template>
    <ComboboxPrimitive.Item data-slot="combobox-item" :value="props.value" :class="cn(menu.selectableItem(), props.class)">
        <template #default="scope">
            <ComboboxPrimitive.ItemIndicator :class="menu.itemIndicator()" data-slot="combobox-item-indicator">
                <CheckIcon />
            </ComboboxPrimitive.ItemIndicator>
            <slot v-bind="scope ?? {}" />
        </template>
        <template v-if="$slots.render" #render="scope">
            <slot name="render" v-bind="scope" />
        </template>
    </ComboboxPrimitive.Item>
</template>
