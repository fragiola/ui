<script setup lang="ts">
import { Tooltip as TooltipPrimitive } from "@fragiola/primitives-vue/tooltip";
import type { HTMLAttributes } from "vue";
import { popup } from "#/families/popup";
import { POSITIONER_DEFAULTS } from "#/lib/base";
import { cn } from "#/lib/cn";

// Content — portal, positioner and popup: `popup.tooltip` (inverted
// palette, compact, fade only; a text label, not a popover). It takes the
// positioner's placement, as Popover does: the sidebar's icon rail puts its
// tooltips on the inline-end side. The consumer's attributes land on the
// popup.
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
    <TooltipPrimitive.Portal>
        <TooltipPrimitive.Positioner
            v-bind="POSITIONER_DEFAULTS"
            class="z-50 outline-none"
            :align="props.align"
            :align-offset="props.alignOffset"
            :side="props.side"
            :side-offset="props.sideOffset"
        >
            <TooltipPrimitive.Popup data-slot="tooltip-content" v-bind="$attrs" :class="cn(popup.tooltip(), props.class)">
                <slot />
            </TooltipPrimitive.Popup>
        </TooltipPrimitive.Positioner>
    </TooltipPrimitive.Portal>
</template>
