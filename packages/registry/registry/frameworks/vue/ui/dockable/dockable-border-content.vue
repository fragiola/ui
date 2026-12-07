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
import Splitter from "./dockable-splitter.vue";

// The package's parts, typed by the registry `T`.
const DockablePrimitive = typedDockable<T>();

// BorderContent — a border's panel area. Its splitter defaults to the styled
// one too (React's `renderSplitter`: the `#splitter` slot).
const props = withDefaults(
    defineProps<{
        node: BorderNode<T>;
        splitter?: boolean;
        as?: AsProp;
        class?: HTMLAttributes["class"];
    }>(),
    { splitter: undefined },
);
</script>

<template>
    <DockablePrimitive.BorderContent
        data-slot="dockable-border-content"
        :node="props.node"
        :splitter="props.splitter"
        :as="props.as"
        :class="cn(dock.borderContent(), props.class)"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
        <template v-if="!$slots.splitter" #splitter>
            <Splitter :node="props.node" />
        </template>
    </DockablePrimitive.BorderContent>
</template>
