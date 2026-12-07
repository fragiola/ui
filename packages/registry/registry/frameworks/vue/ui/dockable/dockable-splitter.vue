<script setup lang="ts" generic="T extends DockableTypes = AnyTypes">
import {
    type AnyTypes,
    type AsProp,
    type BorderNode,
    type DockableTypes,
    typedDockable,
    type RowNode,
} from "@fragiola/dockable-vue";
import type { HTMLAttributes } from "vue";
import { dock } from "#/families/dock";
import { cn } from "#/lib/cn";

// The package's parts, typed by the registry `T`.
const DockablePrimitive = typedDockable<T>();

// Splitter — a splitter has no name of its own (`role="separator"`):
// "Resize" unless the consumer gives one. It draws the handle's mark
// (`dock.splitterMark`, the Splitter's grip) unless the consumer gives
// content of its own.
const props = defineProps<{
    node: RowNode<T> | BorderNode<T>;
    index?: number;
    as?: AsProp;
    class?: HTMLAttributes["class"];
}>();
</script>

<template>
    <DockablePrimitive.Splitter
        data-slot="dockable-splitter"
        aria-label="Resize"
        :node="props.node"
        :index="props.index"
        :as="props.as"
        :class="cn(dock.splitter(), props.class)"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
        <template v-if="!$slots.default" #default>
            <span
                data-slot="dockable-splitter-mark"
                aria-hidden="true"
                :class="dock.splitterMark()"
            />
        </template>
    </DockablePrimitive.Splitter>
</template>
