<script setup lang="ts" generic="F extends FlowFeatures = readonly []">
import { type FlowFeatures, Flow as FlowPrimitive } from "@fragiola/flow-vue";
import { computed, type HTMLAttributes } from "vue";
import { graph } from "#/families/graph";
import { cn } from "#/lib/cn";

// Root — the flow: owns the model and the engine, and fills the box it is
// given (a default height until the app gives one). A `group` (the package
// sets no role): name it with `aria-label`. Put the Background, the Viewport
// and the panels (Controls, MiniMap, a Panel) inside. With drag() in its
// `features`, it marks itself `data-draggable` (the nodes' grab cursor): the
// one attribute the layer adds. A `model` of the app's carries its own
// features, which the Root cannot read: give the attribute yourself.
// `model`, `default-nodes`, `default-edges`, `v-model:nodes`,
// `v-model:edges`, `v-model:viewport`, `fit-view`, `flow-ref`, the engine's
// options and its events (`@node-click`, …) fall through to the package's
// Root; its default slot gets `{ state }`.
const props = defineProps<{
    features?: F | undefined;
    class?: HTMLAttributes["class"];
}>();

const draggable = computed(() =>
    (props.features ?? []).some((feature) => feature.name === "drag"),
);
</script>

<template>
    <FlowPrimitive.Root
        data-slot="flow"
        :data-draggable="draggable ? '' : undefined"
        role="group"
        :features="props.features"
        :class="cn(graph.root(), props.class)"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </FlowPrimitive.Root>
</template>
