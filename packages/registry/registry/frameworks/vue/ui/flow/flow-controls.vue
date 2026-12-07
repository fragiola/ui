<script setup lang="ts">
import { type AsProp, Flow as FlowPrimitive } from "@fragiola/flow-vue";
import type { HTMLAttributes } from "vue";
import { graph } from "#/families/graph";
import { cn } from "#/lib/cn";
import { ButtonGroup } from "#/ui/button-group";

// Controls — the viewport's buttons: inside the Root, outside the Viewport,
// at its bottom start corner. A vertical Button Group, raised over the
// canvas (`as` or a `#render` of the app's replaces it). A `group`: "Flow
// controls" unless named.
const props = defineProps<{
    as?: AsProp | undefined;
    class?: HTMLAttributes["class"];
}>();
</script>

<template>
    <FlowPrimitive.Controls
        data-slot="flow-controls"
        aria-label="Flow controls"
        :as="props.as ?? ButtonGroup.Root"
        :orientation="props.as ? undefined : 'vertical'"
        :class="cn(graph.controls(), props.class)"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </FlowPrimitive.Controls>
</template>
