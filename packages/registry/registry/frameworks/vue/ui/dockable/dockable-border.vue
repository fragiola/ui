<script setup lang="ts" generic="T extends DockableTypes = AnyTypes">
import {
    type AnyTypes,
    type AsProp,
    type BorderNode,
    type DockableTypes,
    typedDockable,
} from "@fragiola/dockable-vue";
import type { HTMLAttributes } from "vue";
import { dock } from "#/families/dock";
import { cn } from "#/lib/cn";

// The package's parts, typed by the registry `T`.
const DockablePrimitive = typedDockable<T>();

// Border — a border's strip: its tab list, and the buttons it needs.
const props = defineProps<{
    node: BorderNode<T>;
    tabDirection?: "up" | "down";
    as?: AsProp;
    class?: HTMLAttributes["class"];
}>();
</script>

<template>
    <DockablePrimitive.Border
        data-slot="dockable-border"
        :node="props.node"
        :tab-direction="props.tabDirection"
        :as="props.as"
        :class="cn(dock.border(), props.class)"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </DockablePrimitive.Border>
</template>
