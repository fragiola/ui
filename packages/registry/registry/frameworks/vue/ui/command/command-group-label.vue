<script setup lang="ts">
import { Command as CommandPrimitive } from "@fragiola/primitives-vue/command";
import type { HTMLAttributes } from "vue";
import { menu } from "#/families/menu";
import { cn } from "#/lib/cn";

// GroupLabel — `menu.label`, the popup list's label.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <CommandPrimitive.GroupLabel data-slot="command-group-label" :class="cn(menu.label(), props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </CommandPrimitive.GroupLabel>
</template>
