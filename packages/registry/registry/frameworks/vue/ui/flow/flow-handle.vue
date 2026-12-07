<script setup lang="ts">
import {
    type AsProp,
    Flow as FlowPrimitive,
    type HandleSide,
    type HandleState,
    type HandleType,
} from "@fragiola/flow-vue";
import type { HTMLAttributes } from "vue";
import { graph } from "#/families/graph";
import { cn } from "#/lib/cn";

// Handle — a node's connection point (`type`: source or target, `side`:
// top, right, bottom or left — the canvas's own sides, see
// families/graph.ts). With `keyboard()` and `connection()` it takes focus:
// name it (`aria-label`, "Output"). `handle-id`, `connectable`, … fall
// through.
//
// The member, the consumer's class, then the danger palette while the
// state refuses a connection — last, so a palette class the consumer gives
// (the palette channel) does not swallow it (families/graph.ts). Vue has no
// class of the state (it normalizes `class` before a component sees it), so
// the part draws its element in the package's `render` slot, where the
// state is: the element `as` names (a `div` by default), or the
// consumer's own `#render`, given the same props.
const props = defineProps<{
    type: HandleType;
    side: HandleSide;
    as?: AsProp | undefined;
    class?: HTMLAttributes["class"];
}>();

function refused(
    element: Record<string, unknown>,
    state: HandleState,
): Record<string, unknown> {
    return {
        ...element,
        class: cn(element.class as string, state.invalid && graph.refused()),
    };
}
</script>

<template>
    <FlowPrimitive.Handle
        data-slot="flow-handle"
        :type="props.type"
        :side="props.side"
        :class="cn(graph.port(), props.class)"
    >
        <template #render="{ props: element, state, children }">
            <slot
                v-if="$slots.render"
                name="render"
                :props="refused(element, state)"
                :state="state"
                :children="children"
            />
            <component :is="props.as ?? 'div'" v-else v-bind="refused(element, state)">
                <component :is="children" />
            </component>
        </template>
        <template v-if="$slots.default" #default="scope">
            <slot v-bind="scope" />
        </template>
    </FlowPrimitive.Handle>
</template>
