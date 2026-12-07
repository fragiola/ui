<script setup lang="ts">
import {
    NodeResizer as NodeResizerPrimitive,
    RESIZE_POSITIONS,
} from "@fragiola/flow-vue/resize";
import ResizeHandle from "./flow-resize-handle.vue";

// NodeResizer — a node's resizer (`resize()` in the Root's features),
// inside its Node: render it while the node may be resized (while it is
// selected, say). Its limits (`min-width`, …, `keep-aspect-ratio`,
// `direction`) are the node's own and fall through. It draws a ResizeHandle
// at each corner and side — these styled ones — unless its default slot
// draws its own.
const props = defineProps<{ nodeId?: string | undefined }>();
</script>

<template>
    <NodeResizerPrimitive data-slot="flow-node-resizer" :node-id="props.nodeId">
        <template v-if="$slots.render" #render="scope">
            <slot name="render" v-bind="scope" />
        </template>
        <template #default="scope">
            <slot v-bind="scope">
                <ResizeHandle
                    v-for="position in RESIZE_POSITIONS"
                    :key="position"
                    :position="position"
                    :node-id="props.nodeId"
                />
            </slot>
        </template>
    </NodeResizerPrimitive>
</template>
