<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { Clickable } from "#/atoms/clickable";
import { cn } from "#/lib/cn";

// MenuAction — the end-side slot of a menu item, a Clickable icon button.
// It sits at a fixed offset from the item's top, per button size, not
// centred: an item that holds an open sub-menu is taller than its button.
// `show-on-hover` hides it until the item is hovered or focused, on desktop.
const props = defineProps<{
    showOnHover?: boolean;
    class?: HTMLAttributes["class"];
}>();
</script>

<template>
    <Clickable.Button
        data-slot="sidebar-menu-action"
        variant="icon"
        shape="square"
        size="xs"
        :class="
            cn(
                'absolute end-1 top-1.5 peer-data-[size=sm]/menu-button:top-1 peer-data-[size=lg]/menu-button:top-3.5 group-data-[collapsible=icon]/sidebar:hidden',
                'size-5 peer-hover/menu-button:text-palette-contrast',
                'after:absolute after:-inset-2 @2xl/sidebar:after:hidden',
                props.showOnHover &&
                    '@2xl/sidebar:opacity-0 group-focus-within/menu-item:opacity-100 group-hover/menu-item:opacity-100 aria-expanded:opacity-100 data-popup-open:opacity-100',
                props.class,
            )
        "
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </Clickable.Button>
</template>
