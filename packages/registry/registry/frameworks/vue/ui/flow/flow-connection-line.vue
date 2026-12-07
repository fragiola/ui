<script setup lang="ts">
import {
    type AsProp,
    type ConnectionLineState,
    Flow as FlowPrimitive,
} from "@fragiola/flow-vue";
import type { HTMLAttributes } from "vue";
import { graph } from "#/families/graph";
import { cn } from "#/lib/cn";

// ConnectionLine — the connection being drawn (`connection()`,
// `reconnection()`), last in the Viewport: rendered only then. A refused
// drop turns it danger, from its state: the part draws its element (an
// `svg`, or what `as` names, or the consumer's `#render`) in the package's
// `render` slot, as Handle does. Its default slot (`v-slot="{ connection }"`)
// draws the line.
const props = defineProps<{
    as?: AsProp | undefined;
    class?: HTMLAttributes["class"];
}>();

function refused(
    element: Record<string, unknown>,
    state: ConnectionLineState,
): Record<string, unknown> {
    return {
        ...element,
        class: cn(element.class as string, state.invalid && graph.refused()),
    };
}
</script>

<template>
    <FlowPrimitive.ConnectionLine
        data-slot="flow-connection-line"
        :class="cn(graph.connectionLine(), props.class)"
    >
        <template #render="{ props: element, state, children }">
            <slot
                v-if="$slots.render"
                name="render"
                :props="refused(element, state)"
                :state="state"
                :children="children"
            />
            <component :is="props.as ?? 'svg'" v-else v-bind="refused(element, state)">
                <component :is="children" />
            </component>
        </template>
        <template v-if="$slots.default" #default="scope">
            <slot v-bind="scope" />
        </template>
    </FlowPrimitive.ConnectionLine>
</template>
