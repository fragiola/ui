<script setup lang="ts">
import { NavigationMenu as NavigationMenuPrimitive } from "@fragiola/primitives-vue/navigation-menu";
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// Backdrop — an optional scrim behind the open menu.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <NavigationMenuPrimitive.Backdrop data-slot="navigation-menu-backdrop" :class="cn('fixed inset-0 z-40 bg-scrim', 'data-open:animate-in data-open:fade-in-0', 'data-closed:animate-out data-closed:fade-out-0 data-closed:fill-mode-forwards duration-150', props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </NavigationMenuPrimitive.Backdrop>
</template>
