<script setup lang="ts">
import { Drawer as DrawerPrimitive } from "@fragiola/primitives-vue/drawer";
import type { HTMLAttributes } from "vue";
import { layer } from "#/families/layer";
import { cn } from "#/lib/cn";

// Popup — the surface: layer.panel, plus the size for the anchored edge,
// the transform against the primitive's swipe-movement variables and the
// slide on open and close (on `translate`, so it composes with the swipe
// transform). The exit scales with the swipe's strength; the transition is
// off while the finger is down. Radius is removed on the anchored edge only,
// physical for left/right as the anchoring and the slide are (React's
// ui/drawer.tsx says why).
const props = withDefaults(
    defineProps<{
        side?: "up" | "down" | "left" | "right";
        class?: HTMLAttributes["class"];
    }>(),
    { side: "right" },
);
</script>

<template>
    <DrawerPrimitive.Popup
        data-slot="drawer-popup"
        :data-side="props.side"
        :class="
            cn(
                layer.panel(),
                'pointer-events-auto outline-none',
                'ease-[cubic-bezier(0.32,0.72,0,1)] will-change-transform',
                'data-swiping:duration-0 data-swiping:select-none',
                'data-ending-style:duration-[calc(var(--drawer-swipe-strength,1)*300ms*var(--motion-scale,1))]',
                props.side === 'right' &&
                    'h-full w-80 rounded-r-none [transform:translateX(var(--drawer-swipe-movement-x))] data-starting-style:translate-x-full data-ending-style:translate-x-full',
                props.side === 'left' &&
                    'h-full w-80 rounded-l-none [transform:translateX(var(--drawer-swipe-movement-x))] data-starting-style:-translate-x-full data-ending-style:-translate-x-full',
                props.side === 'up' &&
                    'w-full max-h-[85vh] rounded-t-none [transform:translateY(var(--drawer-swipe-movement-y))] data-starting-style:-translate-y-full data-ending-style:-translate-y-full',
                props.side === 'down' &&
                    'w-full max-h-[85vh] rounded-b-none [transform:translateY(var(--drawer-swipe-movement-y))] data-starting-style:translate-y-full data-ending-style:translate-y-full',
                props.class,
            )
        "
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </DrawerPrimitive.Popup>
</template>
