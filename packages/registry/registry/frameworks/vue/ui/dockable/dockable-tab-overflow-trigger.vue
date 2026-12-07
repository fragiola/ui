<script setup lang="ts" generic="T extends DockableTypes = AnyTypes">
import {
    type AnyTypes,
    type AsProp,
    type DockableTypes,
    typedDockable,
    type TabOverflowTriggerState,
} from "@fragiola/dockable-vue";
import { ChevronDownIcon } from "@lucide/vue";
import type { HTMLAttributes } from "vue";
import { Clickable } from "#/atoms/clickable";
import { iconSize } from "#/atoms/icon";
import { cn } from "#/lib/cn";

// The package's parts, typed by the registry `T`.
const DockablePrimitive = typedDockable<T>();

// TabOverflowTrigger — the button that lists the tabs that do not fit. The
// primitive renders it only while tabs are hidden and reserves its width in
// the strip; it shows how many. A `#render` slot or `as` replaces the
// Clickable, as React's `render`; the default slot replaces the count.
const props = defineProps<{ as?: AsProp; class?: HTMLAttributes["class"] }>();

defineSlots<{
    default?: (scope: { state: TabOverflowTriggerState<T> }) => unknown;
    render?: (scope: {
        props: Record<string, unknown>;
        state: TabOverflowTriggerState<T>;
        children: unknown;
    }) => unknown;
}>();
</script>

<template>
    <DockablePrimitive.TabOverflowTrigger
        data-slot="dockable-tab-overflow-trigger"
        :as="props.as"
        :class="cn(props.class)"
    >
        <template v-if="$slots.render" #render="scope">
            <slot name="render" v-bind="scope" />
        </template>
        <template v-else-if="!props.as" #render="{ props: button, state, children }">
            <Clickable.Button
                variant="ghost"
                size="sm"
                v-bind="button"
                :aria-label="
                    (button['aria-label'] as string | undefined) ??
                    `${state.hiddenTabs.length} more tabs`
                "
            >
                <component :is="children" v-if="$slots.default" />
                <template v-else>{{ state.hiddenTabs.length }}<ChevronDownIcon :class="iconSize.buttonSm" /></template>
            </Clickable.Button>
        </template>
        <template v-if="$slots.default" #default="scope">
            <slot v-bind="scope" />
        </template>
    </DockablePrimitive.TabOverflowTrigger>
</template>
