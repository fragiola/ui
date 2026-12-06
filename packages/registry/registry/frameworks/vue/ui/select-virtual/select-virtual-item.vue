<script setup lang="ts">
import { Select as SelectPrimitive } from "@fragiola/primitives-vue/select-virtual";
import { CheckIcon } from "@lucide/vue";
import type { HTMLAttributes } from "vue";
import { menu } from "#/families/menu";
import { cn } from "#/lib/cn";

// Item — the option with room for its check (menu.selectableItem): its
// `value`; `label` and `disabled` fall through to the primitive.
const props = defineProps<{ value: string; class?: HTMLAttributes["class"] }>();
</script>

<template>
    <SelectPrimitive.Item data-slot="select-item" :value="props.value" :class="cn(menu.selectableItem(), props.class)">
        <template v-if="$slots.render" #render="scope">
            <slot name="render" v-bind="scope" />
        </template>
        <template #default="scope">
            <SelectPrimitive.ItemIndicator :class="menu.itemIndicator()" data-slot="select-item-indicator">
                <CheckIcon />
            </SelectPrimitive.ItemIndicator>
            <SelectPrimitive.ItemText><slot v-bind="scope ?? {}" /></SelectPrimitive.ItemText>
        </template>
    </SelectPrimitive.Item>
</template>
