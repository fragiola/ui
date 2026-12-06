<script setup lang="ts">
import { Listbox as ListboxPrimitive } from "@fragiola/primitives-vue/listbox";
import type { HTMLAttributes } from "vue";
import { menu } from "#/families/menu";
import { cn } from "#/lib/cn";

// GroupLabel — `menu.label`.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <ListboxPrimitive.GroupLabel data-slot="listbox-group-label" :class="cn(menu.label(), props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </ListboxPrimitive.GroupLabel>
</template>
