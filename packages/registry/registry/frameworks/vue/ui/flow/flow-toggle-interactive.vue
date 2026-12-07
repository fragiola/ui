<script setup lang="ts">
import { type AsProp, Flow as FlowPrimitive } from "@fragiola/flow-vue";
import { LockIcon, LockOpenIcon } from "@lucide/vue";
import type { HTMLAttributes } from "vue";
import { Clickable } from "#/atoms/clickable";
import { graph } from "#/families/graph";
import { cn } from "#/lib/cn";

// ToggleInteractive — locks the flow (no dragging, connecting or selecting;
// pan and zoom stay) and unlocks it: a toggle, pressed while locked
// (`aria-pressed`, the package's), its icon the lock's state. An icon
// Clickable drawn in the package's `render` slot, where the state is. "Lock"
// unless named; its icon unless given content. An `as` or a `#render` of
// the app's replaces the Clickable.
const props = defineProps<{
    as?: AsProp | undefined;
    class?: HTMLAttributes["class"];
}>();
</script>

<template>
    <FlowPrimitive.ToggleInteractive
        data-slot="flow-toggle-interactive"
        aria-label="Lock"
        :as="props.as"
        :class="cn(graph.toggleInteractive(), props.class)"
    >
        <template v-if="$slots.render" #render="scope">
            <slot name="render" v-bind="scope" />
        </template>
        <template v-else-if="!props.as" #render="{ props: button, state }">
            <Clickable.Button variant="icon" shape="square" size="sm" v-bind="button">
                <slot :state="state">
                    <LockOpenIcon v-if="state.interactive" aria-hidden="true" />
                    <LockIcon v-else aria-hidden="true" />
                </slot>
            </Clickable.Button>
        </template>
        <template v-if="$slots.default" #default="scope">
            <slot v-bind="scope" />
        </template>
    </FlowPrimitive.ToggleInteractive>
</template>
