<script setup lang="ts" generic="T extends DockableTypes = AnyTypes">
import {
    type AnyTypes,
    type AsProp,
    type DockableTypes,
    typedDockable,
    type RowNode,
    type RowSplitterProps,
    type RowState,
    type TabsetNode,
} from "@fragiola/dockable-vue";
import type { HTMLAttributes } from "vue";
import { dock } from "#/families/dock";
import { cn } from "#/lib/cn";

// The package's parts, typed by the registry `T`.
const DockablePrimitive = typedDockable<T>();

// Row — lays its children out by weight; the root row carries the gutter.
// Its default slot renders each child (`v-slot="{ node }"`, React's children
// function); its splitters are the root's (see Root) unless it has a
// `#splitter` slot of its own. `:splitter="false"` renders none.
const props = withDefaults(
    defineProps<{
        node?: RowNode<T>;
        splitter?: boolean;
        as?: AsProp;
        class?: HTMLAttributes["class"];
    }>(),
    { splitter: undefined },
);

defineSlots<{
    default?: (scope: { node: TabsetNode<T> | RowNode<T> }) => unknown;
    splitter?: (scope: { props: RowSplitterProps<T> }) => unknown;
    render?: (scope: {
        props: Record<string, unknown>;
        state: RowState;
        children: unknown;
    }) => unknown;
}>();
</script>

<template>
    <DockablePrimitive.Row
        data-slot="dockable-row"
        :node="props.node"
        :splitter="props.splitter"
        :as="props.as"
        :class="cn(dock.row(), props.class)"
    >
        <template v-if="$slots.default" #default="scope">
            <slot v-bind="scope" />
        </template>
        <template v-if="$slots.splitter" #splitter="scope">
            <slot name="splitter" v-bind="scope" />
        </template>
        <template v-if="$slots.render" #render="scope">
            <slot name="render" v-bind="scope" />
        </template>
    </DockablePrimitive.Row>
</template>
