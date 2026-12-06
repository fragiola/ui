<script setup lang="ts">
import { Menu as MenuPrimitive } from "@fragiola/primitives-vue/menu";
import type { HTMLAttributes } from "vue";
import { menu } from "#/families/menu";
import { cn } from "#/lib/cn";

// Trigger — the bar's item (`menu.barItem`), lit by hover and by its open
// menu.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <MenuPrimitive.Trigger data-slot="menubar-trigger" :class="cn(menu.barItem(), props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </MenuPrimitive.Trigger>
</template>
