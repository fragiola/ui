<script setup lang="ts">
import { NavigationMenu as NavigationMenuPrimitive } from "@fragiola/primitives-vue/navigation-menu";
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// Viewport — morphs between items of different sizes through the
// primitive's --popup-width / --popup-height variables.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <NavigationMenuPrimitive.Viewport data-slot="navigation-menu-viewport" :class="cn('flex w-full origin-(--transform-origin) transition-[width,height] duration-200', props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </NavigationMenuPrimitive.Viewport>
</template>
