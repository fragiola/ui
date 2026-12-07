<script setup lang="ts" generic="T extends DockableTypes = AnyTypes">
import {
    type AnyTypes,
    type DockableTypes,
    type TabOf,
    useDockable,
    useModelState,
} from "@fragiola/dockable-vue";
import { XIcon } from "@lucide/vue";
import type { HTMLAttributes } from "vue";
import { Clickable } from "#/atoms/clickable";
import { iconSize } from "#/atoms/icon";
import { dock } from "#/families/dock";
import { cn } from "#/lib/cn";

// TabClose — a tab's close button, rendered only while `tab.close` would
// apply (the tab's closable, not pinned, no veto). The tab stays the tab
// stop — Ctrl+Delete closes it from the keyboard (Dockable's keyMap) — so
// the button is out of the tab sequence, and a press on it neither selects
// the tab nor activates its tabset. A `@click` listener runs first; one that
// calls `preventDefault()` keeps the tab open.
const props = defineProps<{
    node: TabOf<T>;
    class?: HTMLAttributes["class"];
}>();

const emit = defineEmits<{
    click: [event: MouseEvent];
    pointerdown: [event: PointerEvent];
}>();

const { model } = useDockable<T>();
const closeable = useModelState<T, boolean>((_, current) =>
    current.can("tab.close", { tabId: props.node.id }),
);

function onPointerDown(event: PointerEvent) {
    event.stopPropagation();
    emit("pointerdown", event);
}

function onClick(event: MouseEvent) {
    event.stopPropagation();
    emit("click", event);
    if (!event.defaultPrevented) {
        model.run("tab.close", { tabId: props.node.id });
    }
}
</script>

<template>
    <Clickable.Button
        v-if="closeable"
        data-slot="dockable-tab-close"
        variant="icon"
        size="xs"
        shape="square"
        :tabindex="-1"
        :aria-label="`Close ${props.node.label}`"
        :class="cn(dock.tabAction(), props.class)"
        @pointerdown="onPointerDown"
        @click="onClick"
    >
        <slot><XIcon :class="iconSize.buttonSm" /></slot>
    </Clickable.Button>
</template>
