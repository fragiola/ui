<script setup lang="ts">
import { Listbox as ListboxPrimitive } from "@fragiola/primitives-vue/listbox";
import { CheckIcon } from "@lucide/vue";
import type { HTMLAttributes } from "vue";
import { menu } from "#/families/menu";
import { cn } from "#/lib/cn";

// Item — `menu.option`: the popup item's row, lit by `selected` (soft,
// contrast) with a check (`menu.itemIndicator`), half of soft on hover, and
// the ring inside when focused. `value` is the primitive's, required;
// `label` and `disabled` fall through.
const props = defineProps<{ value: string; class?: HTMLAttributes["class"] }>();
</script>

<template>
    <ListboxPrimitive.Item data-slot="listbox-item"
        :value="props.value" :class="cn(menu.option(), props.class)">
        <template v-if="$slots.render" #render="scope">
            <slot name="render" v-bind="scope" />
        </template>
        <template #default="scope">
            <ListboxPrimitive.ItemIndicator data-slot="listbox-item-indicator" :class="menu.itemIndicator()">
                <CheckIcon />
            </ListboxPrimitive.ItemIndicator>
            <slot v-bind="scope ?? {}" />
        </template>
    </ListboxPrimitive.Item>
</template>
