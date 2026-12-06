<script setup lang="ts">
import { CascadeSelect as CascadeSelectPrimitive } from "@fragiola/primitives-vue/cascade-select";
import type { HTMLAttributes } from "vue";
import { popup } from "#/families/popup";
import { POSITIONER_DEFAULTS } from "#/lib/base";
import { cn } from "#/lib/cn";

// Content — the floating box (`popup.content`), its levels side by side.
// The consumer's attributes land on the popup.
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
    <CascadeSelectPrimitive.Portal>
        <CascadeSelectPrimitive.Positioner
            v-bind="POSITIONER_DEFAULTS"
            class="isolate z-50 outline-none"
            :align="props.align"
            :align-offset="props.alignOffset"
            :side="props.side"
            :side-offset="props.sideOffset"
        >
            <CascadeSelectPrimitive.Popup
                data-slot="cascade-select-content"
                v-bind="$attrs"
                :class="cn(popup.content(), 'flex w-auto overflow-x-auto p-0', props.class)"
            >
                <slot />
            </CascadeSelectPrimitive.Popup>
        </CascadeSelectPrimitive.Positioner>
    </CascadeSelectPrimitive.Portal>
</template>
