<script setup lang="ts">
import { Select as SelectPrimitive } from "@fragiola/primitives-vue/select";
import type { HTMLAttributes } from "vue";
import { popup } from "#/families/popup";
import { POSITIONER_DEFAULTS } from "#/lib/base";
import { cn } from "#/lib/cn";

// Content — portal, positioner and popup (popup.content), below the trigger.
// Fragiola Primitives' listbox is the List part inside the Popup: Content
// wraps its children in one. The consumer's attributes land on the popup.
defineOptions({ inheritAttrs: false });
const props = withDefaults(
    defineProps<{
        align?: "start" | "center" | "end";
        alignOffset?: number;
        side?: "top" | "bottom" | "left" | "right" | "inline-start" | "inline-end";
        sideOffset?: number;
        class?: HTMLAttributes["class"];
    }>(),
    { align: "start", alignOffset: 0, side: "bottom", sideOffset: 4 },
);
</script>

<template>
    <SelectPrimitive.Portal>
        <SelectPrimitive.Positioner
            v-bind="POSITIONER_DEFAULTS"
            class="isolate z-50 outline-none"
            :align="props.align"
            :align-offset="props.alignOffset"
            :side="props.side"
            :side-offset="props.sideOffset"
        >
            <SelectPrimitive.Popup data-slot="select-content" v-bind="$attrs" :class="cn(popup.content(), props.class)">
                <SelectPrimitive.List><slot /></SelectPrimitive.List>
            </SelectPrimitive.Popup>
        </SelectPrimitive.Positioner>
    </SelectPrimitive.Portal>
</template>
