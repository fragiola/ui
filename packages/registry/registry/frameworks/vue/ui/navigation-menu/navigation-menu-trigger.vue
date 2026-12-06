<script setup lang="ts">
import { NavigationMenu as NavigationMenuPrimitive } from "@fragiola/primitives-vue/navigation-menu";
import { ChevronDownIcon } from "@lucide/vue";
import type { HTMLAttributes } from "vue";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";

// Trigger — no typography of its own (the consumer's text is the label).
// The open state is `data-popup-open:bg-palette-soft` (a role). The chevron
// sits on the inline end and turns on open.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <NavigationMenuPrimitive.Trigger
        data-slot="navigation-menu-trigger"
        :class="
            cn(
                'relative cursor-pointer inline-flex items-center gap-2 whitespace-nowrap rounded-control px-3 py-1.5 text-sm font-medium text-palette-accent/85 select-none',
                foundation.hover(),
                foundation.focus(),
                'data-popup-open:bg-palette-soft data-popup-open:text-palette-contrast',
                props.class,
            )
        "
    >
        <template v-if="$slots.render" #render="scope">
            <slot name="render" v-bind="scope" />
        </template>
        <template #default="scope">
            <slot v-bind="scope ?? {}" />
            <ChevronDownIcon
                class="size-icon text-palette-accent/85 transition-transform duration-200 in-data-popup-open:rotate-180"
                data-slot="navigation-menu-icon"
            />
        </template>
    </NavigationMenuPrimitive.Trigger>
</template>
