<script setup lang="ts">
import { Command as CommandPrimitive } from "@fragiola/primitives-vue/command";
import type { HTMLAttributes } from "vue";
import { menu } from "#/families/menu";
import { cn } from "#/lib/cn";

// Item — `menu.item` (the popup item, lit by the primitive's
// `data-highlighted`). `value` is the primitive's, required; `keywords`, `disabled` and `@select` fall
// through to the primitive.
const props = defineProps<{ value: string; class?: HTMLAttributes["class"] }>();
</script>

<template>
    <CommandPrimitive.Item data-slot="command-item"
        :value="props.value" :class="cn(menu.item(), 'shrink-0', props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </CommandPrimitive.Item>
</template>
