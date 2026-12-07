<script setup lang="ts" generic="T extends DockableTypes = AnyTypes">
import {
    type AnyTypes,
    type AsProp,
    type BorderNode,
    type BordersState,
    type DockableTypes,
    typedDockable,
} from "@fragiola/dockable-vue";
import BorderContent from "./dockable-border-content.vue";

// The package's parts, typed by the registry `T`.
const DockablePrimitive = typedDockable<T>();

// Borders — the frame that places the borders around the main layout:
// structural, it only defaults each border's panel area to the styled one
// (React's `renderContent`: the `#content` slot). The default slot is the
// main layout, `#bar="{ border }"` a border's strip (React's `renderBar`).
const props = defineProps<{ as?: AsProp }>();

defineSlots<{
    default?: () => unknown;
    bar?: (scope: { border: BorderNode<T> }) => unknown;
    content?: (scope: { border: BorderNode<T> }) => unknown;
    render?: (scope: {
        props: Record<string, unknown>;
        state: BordersState;
        children: unknown;
    }) => unknown;
}>();
</script>

<template>
    <DockablePrimitive.Borders :as="props.as">
        <template v-if="$slots.default" #default>
            <slot />
        </template>
        <template v-if="$slots.bar" #bar="scope">
            <slot name="bar" v-bind="scope" />
        </template>
        <template v-if="$slots.content" #content="scope">
            <slot name="content" v-bind="scope" />
        </template>
        <template v-if="$slots.render" #render="scope">
            <slot name="render" v-bind="scope" />
        </template>
        <template v-if="!$slots.content" #content="{ border }">
            <BorderContent :node="border" />
        </template>
    </DockablePrimitive.Borders>
</template>
