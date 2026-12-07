<script setup lang="ts" generic="T extends DockableTypes = AnyTypes">
import {
    type AnyTypes,
    type AsProp,
    type DockableTypes,
    typedDockable,
    type TabOf,
} from "@fragiola/dockable-vue";
import type { HTMLAttributes } from "vue";
import { dock } from "#/families/dock";
import { cn } from "#/lib/cn";

// The package's parts, typed by the registry `T`.
const DockablePrimitive = typedDockable<T>();

// Panel — a tab's content, positioned by the engine over its tabset's
// content area (or a border's, or a window's).
const props = withDefaults(
    defineProps<{
        node: TabOf<T>;
        scrollable?: boolean;
        remountInWindow?: boolean;
        as?: AsProp;
        class?: HTMLAttributes["class"];
    }>(),
    { scrollable: undefined, remountInWindow: undefined },
);
</script>

<template>
    <DockablePrimitive.Panel
        data-slot="dockable-panel"
        :node="props.node"
        :scrollable="props.scrollable"
        :remount-in-window="props.remountInWindow"
        :as="props.as"
        :class="cn(dock.panel(), props.class)"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </DockablePrimitive.Panel>
</template>
