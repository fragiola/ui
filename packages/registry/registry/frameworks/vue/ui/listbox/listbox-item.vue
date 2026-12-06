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
        <template v-for="(_, name) in $slots" #[name]="scope">
            <template v-if="name === 'default'">
                <ListboxPrimitive.ItemIndicator data-slot="listbox-item-indicator" :class="menu.itemIndicator()">
                    <CheckIcon />
                </ListboxPrimitive.ItemIndicator>
                <slot :name="name" v-bind="scope ?? {}" />
            </template>
            <slot v-else :name="name" v-bind="scope ?? {}" />
        </template>
    </ListboxPrimitive.Item>
</template>
