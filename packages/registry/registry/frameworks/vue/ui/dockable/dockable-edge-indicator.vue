<script setup lang="ts">
import {
    type AsProp,
    type BorderLocation,
    Dockable as DockablePrimitive,
} from "@fragiola/dockable-vue";
import type { HTMLAttributes } from "vue";
import { dock } from "#/families/dock";
import { cn } from "#/lib/cn";

// EdgeIndicator — the layout's edge a dragged tab would dock to.
const props = defineProps<{
    edge: BorderLocation;
    as?: AsProp;
    class?: HTMLAttributes["class"];
}>();
</script>

<template>
    <DockablePrimitive.EdgeIndicator
        data-slot="dockable-edge-indicator"
        :edge="props.edge"
        :as="props.as"
        :class="cn(dock.edgeIndicator(), props.class)"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </DockablePrimitive.EdgeIndicator>
</template>
