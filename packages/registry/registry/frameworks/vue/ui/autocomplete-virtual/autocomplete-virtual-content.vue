<script setup lang="ts">
import { Autocomplete as AutocompletePrimitive } from "@fragiola/primitives-vue/autocomplete-virtual";
import type { HTMLAttributes } from "vue";
import { popup } from "#/families/popup";
import { POSITIONER_DEFAULTS } from "#/lib/base";
import { cn } from "#/lib/cn";

// Content — portal, positioner and the floating box (`popup.content`),
// below the input, aligned to its start, 4px away. The consumer's
// attributes land on the popup.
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
    <AutocompletePrimitive.Portal>
        <AutocompletePrimitive.Positioner
            v-bind="POSITIONER_DEFAULTS"
            class="isolate z-50 outline-none"
            :align="props.align"
            :align-offset="props.alignOffset"
            :side="props.side"
            :side-offset="props.sideOffset"
        >
            <AutocompletePrimitive.Popup
                data-slot="autocomplete-content"
                v-bind="$attrs"
                :class="cn(popup.content(), props.class)"
            >
                <template v-for="(_, name) in $slots" #[name]="scope">
                    <slot :name="name" v-bind="scope ?? {}" />
                </template>
            </AutocompletePrimitive.Popup>
        </AutocompletePrimitive.Positioner>
    </AutocompletePrimitive.Portal>
</template>
