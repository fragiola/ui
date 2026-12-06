<script setup lang="ts">
import type { AsProp } from "@fragiola/primitives-vue/render";
import { Steps as StepsPrimitive } from "@fragiola/primitives-vue/steps";
import type { HTMLAttributes } from "vue";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";

// Separator — the line to the next step: the `rail`, filled with `ring`
// (`checked`) once the step is done. Vertical, it runs down from the
// indicator's centre.
const props = defineProps<{ as?: AsProp; class?: HTMLAttributes["class"] }>();

type State = { current: boolean; completed: boolean };
const marked = (scope: { props: Record<string, unknown>; state: State }) => ({
    ...scope.props,
    "data-checked": scope.state.completed ? "" : undefined,
    "data-active": scope.state.current ? "" : undefined,
});
</script>

<template>
    <StepsPrimitive.Separator
        data-slot="steps-separator"
        :class="
            cn(
                foundation.rail(),
                foundation.checked(),
                'h-px min-w-6 flex-1 rounded-full data-[orientation=vertical]:absolute data-[orientation=vertical]:start-4 data-[orientation=vertical]:top-10 data-[orientation=vertical]:bottom-2 data-[orientation=vertical]:h-auto data-[orientation=vertical]:w-px data-[orientation=vertical]:min-w-0 data-[orientation=vertical]:-translate-x-1/2 rtl:data-[orientation=vertical]:translate-x-1/2',
                props.class,
            )
        "
    >
        <template #render="scope">
            <slot v-if="$slots.render" name="render" v-bind="{ ...scope, props: marked(scope) }" />
            <component :is="props.as ?? 'div'" v-else v-bind="marked(scope)" />
        </template>
    </StepsPrimitive.Separator>
</template>
