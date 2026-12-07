<script setup lang="ts">
import type { ResizeHandleVariant } from "@fragiola/flow-vue";
import {
    ResizeHandle as ResizeHandlePrimitive,
    type ResizePosition,
} from "@fragiola/flow-vue/resize";
import { computed, type HTMLAttributes } from "vue";
import { graph } from "#/families/graph";
import { cn } from "#/lib/cn";

// ResizeHandle — a corner or side its node is resized from (`position`); a
// side is a line (`variant="line"`). With `keyboard()` it takes focus and
// the arrows resize: name it (`aria-label`, "Resize from the top left
// corner"). A corner draws the handle's mark unless given content.
// `node-id` and `direction` fall through.
const props = defineProps<{
    position: ResizePosition;
    variant?: ResizeHandleVariant | undefined;
    class?: HTMLAttributes["class"];
}>();

const corner = computed(() => props.position.includes("-"));
</script>

<template>
    <ResizeHandlePrimitive
        data-slot="flow-resize-handle"
        :position="props.position"
        :variant="props.variant ?? (corner ? undefined : 'line')"
        :class="cn(graph.resizeHandle(), props.class)"
    >
        <template v-if="$slots.render" #render="scope">
            <slot name="render" v-bind="scope" />
        </template>
        <template #default="scope">
            <slot v-bind="scope">
                <span v-if="corner" data-slot="flow-resize-mark" aria-hidden="true" :class="graph.resizeMark()" />
            </slot>
        </template>
    </ResizeHandlePrimitive>
</template>
