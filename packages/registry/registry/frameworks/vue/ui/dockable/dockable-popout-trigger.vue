<script setup lang="ts" generic="T extends DockableTypes = AnyTypes">
import {
    type AnyTypes,
    type AsProp,
    type DockableTypes,
    typedDockable,
    type PopoutTriggerState,
    type TabOf,
} from "@fragiola/dockable-vue";
import { ArrowDownToLineIcon, SquareArrowOutUpRightIcon } from "@lucide/vue";
import type { HTMLAttributes } from "vue";
import { Clickable } from "#/atoms/clickable";
import { iconSize } from "#/atoms/icon";
import { cn } from "#/lib/cn";

// The package's parts, typed by the registry `T`.
const DockablePrimitive = typedDockable<T>();

// PopoutTrigger — pops the selected tab out into a window and, in a window,
// docks it back. The primitive renders nothing when neither is possible;
// here it renders a Clickable whose name and icon follow its mode. A
// `#render` slot or `as` replaces the Clickable, as React's `render`; the
// default slot replaces the icon.
const props = defineProps<{
    target?: "tab" | "tabset";
    node?: TabOf<T>;
    as?: AsProp;
    class?: HTMLAttributes["class"];
}>();

defineSlots<{
    default?: (scope: { state: PopoutTriggerState }) => unknown;
    render?: (scope: {
        props: Record<string, unknown>;
        state: PopoutTriggerState;
        children: unknown;
    }) => unknown;
}>();
</script>

<template>
    <DockablePrimitive.PopoutTrigger
        data-slot="dockable-popout-button"
        :target="props.target"
        :node="props.node"
        :as="props.as"
        :class="cn(props.class)"
    >
        <template v-if="$slots.render" #render="scope">
            <slot name="render" v-bind="scope" />
        </template>
        <template v-else-if="!props.as" #render="{ props: button, state, children }">
            <Clickable.Button
                variant="icon"
                size="sm"
                shape="square"
                v-bind="button"
                :aria-label="
                    (button['aria-label'] as string | undefined) ??
                    (state.mode === 'dock' ? 'Dock back' : 'Pop out')
                "
            >
                <component :is="children" v-if="$slots.default" />
                <ArrowDownToLineIcon v-else-if="state.mode === 'dock'" :class="iconSize.buttonSm" />
                <SquareArrowOutUpRightIcon v-else :class="iconSize.buttonSm" />
            </Clickable.Button>
        </template>
        <template v-if="$slots.default" #default="scope">
            <slot v-bind="scope" />
        </template>
    </DockablePrimitive.PopoutTrigger>
</template>
