<script setup lang="ts">
import type { RenderSlotProps } from "@fragiola/query-builder-vue";
import {
    DropIndicator as DropIndicatorPrimitive,
    type DropIndicatorState,
} from "@fragiola/query-builder-vue/drag-and-drop";
import type { HTMLAttributes } from "vue";
import { query } from "#/families/query";
import { cn } from "#/lib/cn";

// DropIndicator — where a drag would drop, from the drag and drop entry: put
// one inside each rule and group (after its content). Rendered only while a
// drag targets its node. Needs dragAndDrop() on the Root. `as` and the
// `#render` slot fall through.
const props = defineProps<{ nodeId?: string; class?: HTMLAttributes["class"] }>();

defineSlots<{
    render?: (scope: RenderSlotProps<DropIndicatorState>) => unknown;
}>();
</script>

<template>
    <DropIndicatorPrimitive
        data-slot="query-builder-drop-indicator"
        :node-id="props.nodeId"
        :class="cn(query.dropIndicator(), props.class)"
    >
        <template v-if="$slots.render" #render="scope">
            <slot name="render" v-bind="scope" />
        </template>
    </DropIndicatorPrimitive>
</template>
