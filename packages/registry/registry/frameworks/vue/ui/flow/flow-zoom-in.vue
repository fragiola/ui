<script setup lang="ts">
import { type AsProp, Flow as FlowPrimitive } from "@fragiola/flow-vue";
import { PlusIcon } from "@lucide/vue";
import { Clickable } from "#/atoms/clickable";

// ZoomIn — Zooms in by a step around the root's centre. An icon Clickable (`variant="icon"`,
// square, small) rendered by the package's primitive: its action and its
// `disabled` while the engine refuses it (`data-disabled`) are the
// package's. "Zoom in" unless named; its icon unless given content. An `as`
// or a `#render` of the app's replaces the Clickable.
const props = defineProps<{ as?: AsProp | undefined }>();
</script>

<template>
    <FlowPrimitive.ZoomIn
        data-slot="flow-zoom-in"
        aria-label="Zoom in"
        :as="props.as ?? Clickable.Button"
        v-bind="props.as ? {} : { variant: 'icon', shape: 'square', size: 'sm' }"
    >
        <template v-if="$slots.render" #render="scope">
            <slot name="render" v-bind="scope" />
        </template>
        <template #default="scope">
            <slot v-bind="scope">
                <PlusIcon aria-hidden="true" />
            </slot>
        </template>
    </FlowPrimitive.ZoomIn>
</template>
