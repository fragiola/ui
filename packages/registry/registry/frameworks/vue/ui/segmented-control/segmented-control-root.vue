<script setup lang="ts">
import { SegmentedControl as SegmentedControlPrimitive } from "@fragiola/primitives-vue/segmented-control";
import type { HTMLAttributes } from "vue";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";

// Root — a control box (`box`): the `line` stroke, the control height and
// radius, a 2px inner gap. `v-model:value` (the checked value), `orientation`
// and `disabled` fall through to Fragiola Primitives' SegmentedControl.Root.
// The Indicator is the `current` fill itself, rendered after the Items (the
// primitive measures the checked one) and sliding to it. No
// PrimitivesDirection around it, as React has: Vue reads one
// DirectionProvider (lib/primitives-backed.ts), and a wrapper as the
// template's root would take the consumer's attributes instead of the Root.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();

const INNER_RADIUS = "rounded-[max(0px,calc(var(--radius-control)-2px))]";
</script>

<template>
    <SegmentedControlPrimitive.Root
        data-slot="segmented-control"
        :class="
            cn(
                foundation.box(),
                foundation.disabled(),
                `
                relative isolate inline-flex min-h-control w-fit
                items-stretch gap-0.5 rounded-control p-0.5
                data-[orientation=vertical]:flex-col
                `,
                props.class,
            )
        "
    >
        <slot />
        <SegmentedControlPrimitive.Indicator
            data-slot="segmented-control-indicator"
            data-active=""
            :class="
                cn(
                    foundation.current(),
                    INNER_RADIUS,
                    `
                    absolute -z-10
                    inset-s-(--segment-indicator-inset-inline-start)
                    top-(--segment-indicator-inset-block-start)
                    w-(--segment-indicator-inline-size)
                    h-(--segment-indicator-block-size)
                    transition-[inset-inline-start,top,width,height]
                    duration-200 ease-out motion-reduce:transition-none
                    `,
                )
            "
        />
    </SegmentedControlPrimitive.Root>
</template>
