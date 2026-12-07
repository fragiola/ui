<script setup lang="ts">
import {
    Swappable as SwappablePrimitive,
    type SwappableState,
} from "@fragiola/dnd-vue/swappable";
import type { HTMLAttributes } from "vue";
import { drag } from "#/families/drag";
import { cn } from "#/lib/cn";

// Swappable — makes its one child an item that swaps places with the items
// of its `group`. The options and `@swap` fall through;
// `:translate="false"` adds `placeholder`.
const props = withDefaults(
    defineProps<{
        id: string | number;
        index: number;
        group: string;
        translate?: boolean;
        class?: HTMLAttributes["class"];
    }>(),
    { translate: undefined },
);

defineSlots<{ default?: (scope: { state: SwappableState }) => unknown }>();
</script>

<template>
    <SwappablePrimitive
        :id="props.id"
        :index="props.index"
        :group="props.group"
        :translate="props.translate"
        :class="cn(drag.swappable(), props.translate === false && drag.placeholder(), props.class)"
        v-slot="scope"
    >
        <slot v-bind="scope" />
    </SwappablePrimitive>
</template>
