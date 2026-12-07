<script setup lang="ts" generic="T extends DockableTypes = AnyTypes">
import {
    type AnyTypes,
    type AsProp,
    type DockableTypes,
    typedDockable,
    MAIN_LAYOUT,
    type TabListState,
    type TabOf,
    useDockable,
} from "@fragiola/dockable-vue";
import { computed, type HTMLAttributes } from "vue";
import { dock } from "#/families/dock";
import { cn } from "#/lib/cn";

// The package's parts, typed by the registry `T`.
const DockablePrimitive = typedDockable<T>();

// TabList — a tabset's (or a border's) strip; its default slot renders each
// tab (`v-slot="{ tab }"`, React's children function).
//
// In a popout window the strip keeps every tab and scrolls (`overflow`
// defaults to false there): the overflow menu is a DropdownMenu, whose
// popup teleports into the main document's body — it would open in the
// other window. In the main layout Dockable manages overflow, as by default.
// An explicit `overflow` wins either way.
const props = withDefaults(
    defineProps<{
        orientation?: "horizontal" | "vertical";
        overflow?: boolean;
        as?: AsProp;
        class?: HTMLAttributes["class"];
    }>(),
    { overflow: undefined },
);

defineSlots<{
    default?: (scope: { tab: TabOf<T> }) => unknown;
    render?: (scope: {
        props: Record<string, unknown>;
        state: TabListState;
        children: unknown;
    }) => unknown;
}>();

const { layoutId } = useDockable<T>();
const managed = computed(() => props.overflow ?? layoutId === MAIN_LAYOUT);
</script>

<template>
    <DockablePrimitive.TabList
        data-slot="dockable-tab-list"
        :orientation="props.orientation"
        :overflow="managed"
        :as="props.as"
        :class="cn(managed ? dock.tabList() : dock.scrollingTabList(), props.class)"
    >
        <template v-if="$slots.default" #default="scope">
            <slot v-bind="scope" />
        </template>
        <template v-if="$slots.render" #render="scope">
            <slot name="render" v-bind="scope" />
        </template>
    </DockablePrimitive.TabList>
</template>
