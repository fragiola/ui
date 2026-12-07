<script setup lang="ts">
import { type AsProp, Dockable as DockablePrimitive } from "@fragiola/dockable-vue";
import type { HTMLAttributes } from "vue";
import { dock } from "#/families/dock";
import { cn } from "#/lib/cn";

// DropIndicator — where a dragged tab would land.
const props = defineProps<{ as?: AsProp; class?: HTMLAttributes["class"] }>();
</script>

<template>
    <DockablePrimitive.DropIndicator
        data-slot="dockable-drop-indicator"
        :as="props.as"
        :class="cn(dock.dropIndicator(), props.class)"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </DockablePrimitive.DropIndicator>
</template>
