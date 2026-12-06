<script setup lang="ts">
import { Popover as PopoverPrimitive } from "@fragiola/primitives-vue/popover";
import { XIcon } from "@lucide/vue";
import type { HTMLAttributes } from "vue";
import { Clickable } from "#/atoms/clickable";
import { popup } from "#/families/popup";
import { POSITIONER_DEFAULTS } from "#/lib/base";
import { cn } from "#/lib/cn";

// Content — portal, positioner and popup: `popup.content`, the floating box
// the menus use (not `layer.panel`: a popover is positioned and sized by
// --available-height, a dialog panel is centred). The corner close button
// (Clickable.Button, icon, small) unless `:show-close="false"`. The
// consumer's attributes land on the popup, not on the portal.
defineOptions({ inheritAttrs: false });
const props = withDefaults(
    defineProps<{
        align?: "start" | "center" | "end";
        alignOffset?: number;
        side?: "top" | "bottom" | "left" | "right" | "inline-start" | "inline-end";
        sideOffset?: number;
        showClose?: boolean;
        class?: HTMLAttributes["class"];
    }>(),
    { showClose: true },
);
</script>

<template>
    <PopoverPrimitive.Portal>
        <PopoverPrimitive.Positioner
            v-bind="POSITIONER_DEFAULTS"
            class="z-50 outline-none"
            :align="props.align"
            :align-offset="props.alignOffset"
            :side="props.side"
            :side-offset="props.sideOffset"
        >
            <PopoverPrimitive.Popup data-slot="popover-content" v-bind="$attrs" :class="cn(popup.content(), props.class)">
                <PopoverPrimitive.Close
                    v-if="props.showClose"
                    :as="Clickable.Button"
                    variant="icon"
                    shape="square"
                    size="sm"
                    aria-label="Close"
                    class="absolute top-4 end-4"
                >
                    <XIcon />
                </PopoverPrimitive.Close>
                <slot />
            </PopoverPrimitive.Popup>
        </PopoverPrimitive.Positioner>
    </PopoverPrimitive.Portal>
</template>
