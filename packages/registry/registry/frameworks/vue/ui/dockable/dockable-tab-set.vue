<script setup lang="ts" generic="T extends DockableTypes = AnyTypes">
import {
    type AnyTypes,
    type AsProp,
    type DockableTypes,
    typedDockable,
    type TabsetNode,
} from "@fragiola/dockable-vue";
import type { HTMLAttributes } from "vue";
import { dock } from "#/families/dock";
import { cn } from "#/lib/cn";

// The package's parts, typed by the registry `T`.
const DockablePrimitive = typedDockable<T>();

// TabSet — a tabset: its header (TabSetHeader) and its content area
// (TabSetContent).
const props = defineProps<{
    node: TabsetNode<T>;
    as?: AsProp;
    class?: HTMLAttributes["class"];
}>();
</script>

<template>
    <DockablePrimitive.TabSet
        data-slot="dockable-tabset"
        :node="props.node"
        :as="props.as"
        :class="cn(dock.tabset(), props.class)"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </DockablePrimitive.TabSet>
</template>
