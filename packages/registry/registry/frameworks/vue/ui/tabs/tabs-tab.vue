<script setup lang="ts">
import type { AsProp } from "@fragiola/primitives-vue/render";
import { Tabs as TabsPrimitive } from "@fragiola/primitives-vue/tabs";
import type { HTMLAttributes } from "vue";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";

// Tab — Fragiola Primitives marks the selected tab `data-selected`;
// `foundation.current()` keys on `data-active`, which the render slot adds
// before rendering the consumer's `#render` slot, its `as` or a button. No
// typography of its own; the active state is `bg-palette-soft` (a role).
// `-mb-px` (horizontal) pulls the tab over the list's line, so the active
// tab's background covers it.
const props = defineProps<{ value: string; as?: AsProp; class?: HTMLAttributes["class"] }>();
</script>

<template>
    <TabsPrimitive.Tab
        data-slot="tabs-tab" :value="props.value"
        :class="
            cn(
                foundation.hover(),
                foundation.current(),
                foundation.focusInset(),
                'relative inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium text-palette-accent/85 select-none transition-colors duration-150',
                'data-disabled:pointer-events-none data-disabled:opacity-50',
                'data-[orientation=horizontal]:-mb-px data-[orientation=horizontal]:rounded-b-none',
                'data-[orientation=vertical]:-ms-px data-[orientation=vertical]:rounded-e-none',
                props.class,
            )
        "
    >
        <template #render="scope">
            <slot
                v-if="$slots.render"
                name="render"
                v-bind="{ ...scope, props: { ...scope.props, 'data-active': scope.state.selected ? '' : undefined } }"
            />
            <component
                :is="props.as ?? 'button'"
                v-else
                v-bind="scope.props"
                :data-active="scope.state.selected ? '' : undefined"
                ><component :is="scope.children"
            /></component>
        </template>
        <template #default="scope"><slot v-bind="scope" /></template>
    </TabsPrimitive.Tab>
</template>
