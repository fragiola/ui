<script setup lang="ts">
import { HoverCard as HoverCardPrimitive } from "@fragiola/primitives-vue/hover-card";
import type { HTMLAttributes } from "vue";
import { popup } from "#/families/popup";
import { POSITIONER_DEFAULTS } from "#/lib/base";
import { cn } from "#/lib/cn";

// Content — portal, positioner and popup: `popup.content` with a card's
// padding and width. Not modal, it never takes the focus and stays open
// while the pointer is over it. The consumer's attributes land on the popup.
defineOptions({ inheritAttrs: false });
const props = withDefaults(
    defineProps<{
        align?: "start" | "center" | "end";
        alignOffset?: number;
        side?: "top" | "bottom" | "left" | "right" | "inline-start" | "inline-end";
        sideOffset?: number;
        class?: HTMLAttributes["class"];
    }>(),
    { sideOffset: 4 },
);
</script>

<template>
    <HoverCardPrimitive.Portal>
        <HoverCardPrimitive.Positioner
            v-bind="POSITIONER_DEFAULTS"
            class="isolate z-50 outline-none"
            :align="props.align"
            :align-offset="props.alignOffset"
            :side="props.side"
            :side-offset="props.sideOffset"
        >
            <HoverCardPrimitive.Popup
                data-slot="hover-card-content"
                v-bind="$attrs"
                :class="cn(popup.content(), 'w-64 p-4', props.class)"
            >
                <slot />
            </HoverCardPrimitive.Popup>
        </HoverCardPrimitive.Positioner>
    </HoverCardPrimitive.Portal>
</template>
