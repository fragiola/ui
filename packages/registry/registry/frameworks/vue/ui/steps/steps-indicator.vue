<script setup lang="ts">
import { CheckIcon } from "@lucide/vue";
import type { AsProp } from "@fragiola/primitives-vue/render";
import { Steps as StepsPrimitive } from "@fragiola/primitives-vue/steps";
import type { HTMLAttributes } from "vue";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";

// Indicator — the step's number, or a check once it is done (the default
// slot replaces the number). The foundation's members read its state from
// `data-checked` (done) and `data-active` (current), which the render slot
// adds before rendering the consumer's `#render` slot, its `as` or a span.
const props = defineProps<{ as?: AsProp; class?: HTMLAttributes["class"] }>();

type State = { index: number; current: boolean; completed: boolean };
const marked = (scope: { props: Record<string, unknown>; state: State }) => ({
    ...scope.props,
    "data-checked": scope.state.completed ? "" : undefined,
    "data-active": scope.state.current ? "" : undefined,
});
</script>

<template>
    <StepsPrimitive.Indicator
        data-slot="steps-indicator"
        :class="
            cn(
                foundation.box(),
                foundation.current(),
                foundation.checked(),
                'flex size-8 shrink-0 items-center justify-center rounded-full text-sm tabular-nums text-palette-accent/85 [&_svg]:size-icon',
                props.class,
            )
        "
    >
        <template #render="scope">
            <slot v-if="$slots.render" name="render" v-bind="{ ...scope, props: marked(scope) }" />
            <component :is="props.as ?? 'span'" v-else v-bind="marked(scope)">
                <CheckIcon v-if="scope.state.completed" />
                <slot v-else>{{ scope.state.index + 1 }}</slot>
            </component>
        </template>
    </StepsPrimitive.Indicator>
</template>
