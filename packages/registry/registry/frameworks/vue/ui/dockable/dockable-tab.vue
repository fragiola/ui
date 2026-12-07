<script setup lang="ts" generic="T extends DockableTypes = AnyTypes">
import {
    type AnyTypes,
    type AsProp,
    type DockableTypes,
    typedDockable,
    type TabOf,
    type TabState,
} from "@fragiola/dockable-vue";
import type { HTMLAttributes } from "vue";
import { dock } from "#/families/dock";
import { cn } from "#/lib/cn";

// The package's parts, typed by the registry `T`.
const DockablePrimitive = typedDockable<T>();

// Tab — a tab button. It carries the active tabset's marker after its
// content, so a hand-composed layout marks it too. `@rename-request` is
// called on F2 when the model allows the rename (the package's
// `onRenameRequest`).
const props = defineProps<{
    node: TabOf<T>;
    onRenameRequest?: (tab: TabOf<T>) => void;
    as?: AsProp;
    class?: HTMLAttributes["class"];
}>();

defineSlots<{
    default?: (scope: { state: TabState }) => unknown;
    render?: (scope: {
        props: Record<string, unknown>;
        state: TabState;
        children: unknown;
    }) => unknown;
}>();
</script>

<template>
    <DockablePrimitive.Tab
        data-slot="dockable-tab"
        :node="props.node"
        :on-rename-request="props.onRenameRequest"
        :as="props.as"
        :class="cn(dock.tab(), props.class)"
    >
        <template v-if="$slots.render" #render="scope">
            <slot name="render" v-bind="scope" />
        </template>
        <template #default="scope">
            <slot v-bind="scope" />
            <span aria-hidden="true" :class="dock.tabMarker()" />
        </template>
    </DockablePrimitive.Tab>
</template>
