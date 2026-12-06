<script setup lang="ts">
import { Drawer as DrawerPrimitive } from "@fragiola/primitives-vue/drawer";
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// Viewport — the positioning container. The popup is anchored to an edge by
// flex justify; the inline edges (left/right, physical like the primitive's
// swipe direction) invert under RTL. pointer-events-none here,
// pointer-events-auto on the popup.
const props = withDefaults(
    defineProps<{
        side?: "up" | "down" | "left" | "right";
        class?: HTMLAttributes["class"];
    }>(),
    { side: "right" },
);
</script>

<template>
    <DrawerPrimitive.Viewport
        data-slot="drawer-viewport"
        :data-side="props.side"
        :class="
            cn(
                'fixed inset-0 z-50 flex pointer-events-none',
                props.side === 'up' && 'flex-col justify-start',
                props.side === 'down' && 'flex-col justify-end',
                props.side === 'left' && 'flex-row justify-start rtl:flex-row-reverse',
                props.side === 'right' && 'flex-row justify-end rtl:flex-row-reverse',
                props.class,
            )
        "
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </DrawerPrimitive.Viewport>
</template>
