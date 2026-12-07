<script lang="ts">
import type { ComputedRef, InjectionKey } from "vue";

// The palette class the root wears, for the popout windows: in a window's
// document the root is not an ancestor, so the window's floor repeats it.
export const RootPaletteKey: InjectionKey<ComputedRef<string | undefined>> =
    Symbol("DockableRootPalette");
</script>

<script setup lang="ts" generic="T extends DockableTypes = AnyTypes">
import {
    type AnyTypes,
    type AsProp,
    type DockableTypes,
    typedDockable,
    type KeyMap,
    type Model,
    type OnExternalDrag,
    type OpenWindow,
    type PopoutCallback,
    type WindowLayout,
} from "@fragiola/dockable-vue";
import { computed, type HTMLAttributes, normalizeClass, provide } from "vue";
import { dock } from "#/families/dock";
import { cn } from "#/lib/cn";
import Splitter from "./dockable-splitter.vue";

// The package's parts, typed by the registry `T`.
const DockablePrimitive = typedDockable<T>();

// Root — the layout's root (React's: Root in ui/dockable/parts.tsx).
//
// The popout host page the item installs lands in the project root's
// public/, served at `/popout.html`. The package's own default is relative
// to the page ("popout.html"), which a nested route would resolve to a 404.
// Under a base path, pass `popoutURL` (Vite: `${import.meta.env.BASE_URL}
// popout.html`).
// Every row's splitter — the root row, nested rows, a popout's rows — is the
// styled one, from the root's single `#splitter` slot (React's
// `renderSplitter`); a row's own still wins.
//
// The boolean props stay undefined when absent (Vue would cast them to
// false), so the package's defaults apply.
const props = withDefaults(
    defineProps<{
        model: Model<T>;
        keyMap?: KeyMap;
        realtimeResize?: boolean;
        tabDragSpeed?: number;
        popoutURL?: string;
        supportsPopout?: boolean;
        popoutTitle?: (layout: WindowLayout<T>) => string | undefined;
        onPopoutOpen?: PopoutCallback<T>;
        onPopoutClose?: PopoutCallback<T>;
        openWindow?: OpenWindow;
        popoutMirrorRoot?: boolean | readonly string[];
        onExternalDrag?: OnExternalDrag<T>;
        as?: AsProp;
        class?: HTMLAttributes["class"];
    }>(),
    {
        popoutURL: "/popout.html",
        realtimeResize: undefined,
        supportsPopout: undefined,
        popoutMirrorRoot: undefined,
    },
);

// The palette classes of the root's class, whatever its form (a string, an
// array, an object).
provide(
    RootPaletteKey,
    computed(
        () =>
            normalizeClass(props.class)
                .split(/\s+/)
                .filter((name) => name.startsWith("palette-"))
                .join(" ") || undefined,
    ),
);
</script>

<template>
    <DockablePrimitive.Root
        data-slot="dockable"
        :model="props.model"
        :key-map="props.keyMap"
        :realtime-resize="props.realtimeResize"
        :tab-drag-speed="props.tabDragSpeed"
        :popoutURL="props.popoutURL"
        :supports-popout="props.supportsPopout"
        :popout-title="props.popoutTitle"
        :on-popout-open="props.onPopoutOpen"
        :on-popout-close="props.onPopoutClose"
        :open-window="props.openWindow"
        :popout-mirror-root="props.popoutMirrorRoot"
        :on-external-drag="props.onExternalDrag"
        :as="props.as"
        :class="cn(dock.root(), props.class)"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
        <template v-if="!$slots.splitter" #splitter="{ props: splitter }">
            <Splitter v-bind="splitter" />
        </template>
    </DockablePrimitive.Root>
</template>
