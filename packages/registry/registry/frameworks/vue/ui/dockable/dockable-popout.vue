<script setup lang="ts" generic="T extends DockableTypes = AnyTypes">
import {
    type AnyTypes,
    type AsProp,
    type DockableTypes,
    typedDockable,
    type PopoutState,
    type WindowLayout,
} from "@fragiola/dockable-vue";
import { type HTMLAttributes, inject } from "vue";
import { dock } from "#/families/dock";
import { cn } from "#/lib/cn";
import { RootPaletteKey } from "./dockable-root.vue";

// The package's parts, typed by the registry `T`.
const DockablePrimitive = typedDockable<T>();

// Popout — the popout windows; its default slot (`v-slot="{ layout }"`)
// renders a window's layout. A window's floor wears the root's palette
// class, so a re-tinted layout keeps its colours when a tab pops out.
const props = defineProps<{ as?: AsProp; class?: HTMLAttributes["class"] }>();

defineSlots<{
    default?: (scope: { layout: WindowLayout<T> }) => unknown;
    render?: (scope: {
        props: Record<string, unknown>;
        state: PopoutState;
        children: unknown;
    }) => unknown;
}>();

const palette = inject(RootPaletteKey, undefined);
</script>

<template>
    <DockablePrimitive.Popout
        data-slot="dockable-popout"
        :as="props.as"
        :class="cn(dock.popoutRoot(), palette, props.class)"
    >
        <template v-if="$slots.default" #default="scope">
            <slot v-bind="scope" />
        </template>
        <template v-if="$slots.render" #render="scope">
            <slot name="render" v-bind="scope" />
        </template>
    </DockablePrimitive.Popout>
</template>
