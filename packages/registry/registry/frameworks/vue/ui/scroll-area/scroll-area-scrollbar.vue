<script setup lang="ts">
import { ScrollArea as ScrollAreaPrimitive } from "@fragiola/primitives-vue/scroll-area";
import type { HTMLAttributes } from "vue";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";

// Scrollbar — a thin transparent track, shown while the pointer is over the
// area or it scrolls (`data-hovering`, `data-scrolling`), with its Thumb: a
// pill in `line` (`rail`, the track ground of every control), which stands
// out on any floor.
const props = withDefaults(
    defineProps<{
        orientation?: "vertical" | "horizontal";
        class?: HTMLAttributes["class"];
    }>(),
    { orientation: "vertical" },
);
</script>

<template>
    <ScrollAreaPrimitive.Scrollbar
        data-slot="scroll-area-scrollbar"
        :orientation="props.orientation"
        :class="
            cn(
                `
                flex touch-none p-0.5 select-none
                opacity-0 transition-opacity duration-150
                data-hovering:opacity-100 data-scrolling:opacity-100
                motion-reduce:transition-none
                data-[orientation=vertical]:w-2.5
                data-[orientation=horizontal]:h-2.5
                data-[orientation=horizontal]:flex-col
                `,
                props.class,
            )
        "
    >
        <ScrollAreaPrimitive.Thumb
            data-slot="scroll-area-thumb"
            :class="
                cn(
                    foundation.rail(),
                    `
                    rounded-full
                    data-[orientation=vertical]:w-full
                    data-[orientation=horizontal]:h-full
                    `,
                )
            "
        />
    </ScrollAreaPrimitive.Scrollbar>
</template>
