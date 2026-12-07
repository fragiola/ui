<script setup lang="ts" generic="T extends QueryBuilderTypes = QueryBuilderTypes">
import {
    type AnyFeature,
    QueryBuilder as QueryBuilderPrimitive,
    type QueryBuilderModel,
    type QueryBuilderTypes,
    type RenderSlotProps,
    type RootState,
} from "@fragiola/query-builder-vue";
import { computed, type HTMLAttributes } from "vue";
import { query } from "#/families/query";
import { cn } from "#/lib/cn";

// Root — the builder: owns the engine of its model and gives its parts
// their subscriptions. Put a Group inside (the root group). With
// dragAndDrop() in its `features`, it marks itself `data-draggable` (the
// handles' grab cursor): the one attribute the layer adds. `@announce`, `as`
// and the `#render` slot fall through.
const props = defineProps<{
    model: QueryBuilderModel<T>;
    features?: readonly AnyFeature[];
    class?: HTMLAttributes["class"];
}>();

defineSlots<{
    default?: (state: RootState) => unknown;
    render?: (scope: RenderSlotProps<RootState>) => unknown;
}>();

const draggable = computed(() =>
    (props.features ?? []).some((feature) => feature.name === "dragAndDrop"),
);
</script>

<template>
    <QueryBuilderPrimitive.Root
        data-slot="query-builder"
        :data-draggable="draggable ? '' : undefined"
        :model="props.model as QueryBuilderModel"
        :features="props.features"
        :class="cn(query.root(), props.class)"
    >
        <template v-if="$slots.render" #render="scope">
            <slot name="render" v-bind="scope" />
        </template>
        <template #default="state">
            <slot v-bind="state" />
        </template>
    </QueryBuilderPrimitive.Root>
</template>
