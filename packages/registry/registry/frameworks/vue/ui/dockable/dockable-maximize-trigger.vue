<script setup lang="ts" generic="T extends DockableTypes = AnyTypes">
import {
    type AnyTypes,
    type DockableTypes,
    type TabsetNode,
    useDockable,
    useModelState,
} from "@fragiola/dockable-vue";
import { Maximize2Icon, Minimize2Icon } from "@lucide/vue";
import type { HTMLAttributes } from "vue";
import { Clickable } from "#/atoms/clickable";
import { iconSize } from "#/atoms/icon";
import { cn } from "#/lib/cn";

// MaximizeTrigger — maximizes the tabset, or restores the layout when it is
// the maximized one: a toggle (`aria-pressed`), so its name stays the same.
// Rendered only while the model allows the change (a tabset alone in its
// layout cannot maximize). A `@click` listener runs first; one that calls
// `preventDefault()` keeps the layout as it is.
const props = defineProps<{
    node: TabsetNode<T>;
    class?: HTMLAttributes["class"];
}>();

const emit = defineEmits<{ click: [event: MouseEvent] }>();

const { model } = useDockable<T>();
const maximized = useModelState<T, boolean>((_, current) =>
    current.is("tabset-maximized", { tabsetId: props.node.id }),
);
const allowed = useModelState<T, boolean>((_, current) =>
    current.can("tabset.maximize", {
        tabsetId: props.node.id,
        value: !current.is("tabset-maximized", { tabsetId: props.node.id }),
    }),
);

function onClick(event: MouseEvent) {
    emit("click", event);
    if (!event.defaultPrevented) {
        model.run("tabset.maximize", {
            tabsetId: props.node.id,
            value: !maximized.value,
        });
    }
}
</script>

<template>
    <Clickable.Button
        v-if="allowed"
        data-slot="dockable-maximize-button"
        variant="icon"
        size="sm"
        shape="square"
        aria-label="Maximize"
        :aria-pressed="maximized"
        :class="cn(props.class)"
        @click="onClick"
    >
        <slot>
            <Minimize2Icon v-if="maximized" :class="iconSize.buttonSm" />
            <Maximize2Icon v-else :class="iconSize.buttonSm" />
        </slot>
    </Clickable.Button>
</template>
