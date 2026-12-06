<script setup lang="ts">
import { ColorPickerPopover as ColorPickerPopoverPrimitive } from "@fragiola/primitives-vue/color-picker-popover";
import type { HTMLAttributes } from "vue";
import { popup } from "#/families/popup";
import { POSITIONER_DEFAULTS } from "#/lib/base";
import { cn } from "#/lib/cn";

// Content — Portal, Positioner and Popup in one: the `popup.content`
// overlay, a column of the controls, below the trigger at its start; name
// it (`aria-label="Choose color"`). The placement goes to the positioner;
// every other attribute lands on the popup.
defineOptions({ inheritAttrs: false });
const props = withDefaults(
    defineProps<{
        side?: "top" | "bottom" | "left" | "right" | "inline-start" | "inline-end";
        align?: "start" | "center" | "end";
        sideOffset?: number;
        alignOffset?: number;
        collisionPadding?: number;
        anchor?: Element | null;
        class?: HTMLAttributes["class"];
    }>(),
    { align: "start", sideOffset: 4 },
);
</script>

<template>
    <ColorPickerPopoverPrimitive.Portal>
        <ColorPickerPopoverPrimitive.Positioner
            class="z-50 outline-none"
            :side="props.side"
            :align="props.align"
            :side-offset="props.sideOffset"
            :align-offset="props.alignOffset"
            :collision-padding="props.collisionPadding ?? POSITIONER_DEFAULTS.collisionPadding"
            :anchor="props.anchor"
        >
            <ColorPickerPopoverPrimitive.Popup
                data-slot="color-picker-popover-content"
                v-bind="$attrs"
                :class="cn(popup.content(), 'flex w-64 flex-col gap-3 p-3', props.class)"
            >
                <template v-for="(_, name) in $slots" #[name]="scope">
                    <slot :name="name" v-bind="scope ?? {}" />
                </template>
            </ColorPickerPopoverPrimitive.Popup>
        </ColorPickerPopoverPrimitive.Positioner>
    </ColorPickerPopoverPrimitive.Portal>
</template>
