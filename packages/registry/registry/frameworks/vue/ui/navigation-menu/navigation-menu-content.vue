<script setup lang="ts">
import { NavigationMenu as NavigationMenuPrimitive } from "@fragiola/primitives-vue/navigation-menu";
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// Content — moved into the viewport by the primitive. Switching items hides
// the outgoing content at once and slides the incoming one in from the side
// of the trigger that activated it (`data-activation-direction`, physical);
// closing fades it with the popup.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <NavigationMenuPrimitive.Content data-slot="navigation-menu-content" :class="cn('flex flex-col gap-2 p-2 outline-none', 'transition-[opacity,translate] duration-200 ease-out motion-reduce:transition-none', 'data-starting-style:opacity-0 data-ending-style:opacity-0', 'data-starting-style:data-[activation-direction=left]:-translate-x-8', 'data-starting-style:data-[activation-direction=right]:translate-x-8', 'data-ending-style:not-data-[activation-direction=none]:data-activation-direction:hidden', props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </NavigationMenuPrimitive.Content>
</template>
