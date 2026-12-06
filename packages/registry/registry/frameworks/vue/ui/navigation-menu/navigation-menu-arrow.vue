<script setup lang="ts">
import { NavigationMenu as NavigationMenuPrimitive } from "@fragiola/primitives-vue/navigation-menu";
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// Arrow — a small rotated square pointing at the trigger.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <NavigationMenuPrimitive.Arrow data-slot="navigation-menu-arrow" :class="cn('z-50 size-2 rotate-45 border border-palette-line bg-palette-base', 'data-[side=bottom]:top-0 data-[side=bottom]:-translate-y-1/2', 'data-[side=top]:bottom-0 data-[side=top]:translate-y-1/2', 'data-[side=left]:right-0 data-[side=left]:translate-x-1/2', 'data-[side=right]:left-0 data-[side=right]:-translate-x-1/2', props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </NavigationMenuPrimitive.Arrow>
</template>
