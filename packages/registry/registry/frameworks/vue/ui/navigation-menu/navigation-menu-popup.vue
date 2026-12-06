<script setup lang="ts">
import { NavigationMenu as NavigationMenuPrimitive } from "@fragiola/primitives-vue/navigation-menu";
import type { HTMLAttributes } from "vue";
import { popup } from "#/families/popup";
import { cn } from "#/lib/cn";

// Popup — `popup.content`, the floating box dropdown-menu and popover use.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <NavigationMenuPrimitive.Popup data-slot="navigation-menu-popup" :class="cn(popup.content(), 'overflow-hidden', props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </NavigationMenuPrimitive.Popup>
</template>
