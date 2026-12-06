<script setup lang="ts">
import { SegmentedControl as SegmentedControlPrimitive } from "@fragiola/primitives-vue/segmented-control";
import type { AsProp } from "@fragiola/primitives-vue/render";
import type { HTMLAttributes } from "vue";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";

// Item — a segment. The primitive marks the checked one `data-checked` (a
// radio); `foundation.current()` keys on `data-active`, the "where you are"
// attribute, so the part renders through the primitive's `#render` slot and
// adds it (as Tabs does), then renders the consumer's `#render` slot, its
// `as`, or the default button. `value` is declared (the primitive requires
// it); `disabled` falls through.
const props = defineProps<{
    value: string;
    as?: AsProp;
    class?: HTMLAttributes["class"];
}>();

const INNER_RADIUS = "rounded-[max(0px,calc(var(--radius-control)-2px))]";
</script>

<template>
    <SegmentedControlPrimitive.Item
        data-slot="segmented-control-item"
        :value="props.value"
        :class="
            cn(
                foundation.hover(),
                foundation.current(),
                foundation.focusInset(),
                foundation.disabled(),
                INNER_RADIUS,
                `
                current:bg-transparent
                inline-flex flex-1 cursor-pointer items-center justify-center
                gap-2 whitespace-nowrap px-3 text-sm text-palette-accent/85
                select-none transition-colors duration-150
                [&_svg:not([class*='size-'])]:size-icon
                `,
                props.class,
            )
        "
    >
        <template #default="scope">
            <slot v-bind="scope ?? {}" />
        </template>
        <template #render="{ props: item, state, children }">
            <slot
                v-if="$slots.render"
                name="render"
                :props="{ ...item, 'data-active': state.checked ? '' : undefined }"
                :state="state"
                :children="children"
            />
            <component
                :is="props.as ?? 'button'"
                v-else
                v-bind="item"
                :data-active="state.checked ? '' : undefined"
            >
                <component :is="children" />
            </component>
        </template>
    </SegmentedControlPrimitive.Item>
</template>
