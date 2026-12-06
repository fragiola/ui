<script setup lang="ts">
import { Autocomplete as AutocompletePrimitive } from "@fragiola/primitives-vue/autocomplete-virtual";
import type { HTMLAttributes } from "vue";
import { menu } from "#/families/menu";
import { cn } from "#/lib/cn";

// Item — a menu item (`menu.item`, no check: nothing is selected).
// `value` is the item (required by the primitive); `disabled` falls through.
const props = defineProps<{ value: unknown; class?: HTMLAttributes["class"] }>();
</script>

<template>
    <AutocompletePrimitive.Item data-slot="autocomplete-item" :value="props.value" :class="cn(menu.item(), props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </AutocompletePrimitive.Item>
</template>
