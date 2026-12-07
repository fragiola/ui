<script setup lang="ts" generic="T extends DockableTypes = AnyTypes">
import {
    type AnyTypes,
    type DockableTypes,
    type TabContainer,
    useDockable,
    useTabOverflow,
} from "@fragiola/dockable-vue";
import { ChevronDownIcon } from "@lucide/vue";
import type { HTMLAttributes } from "vue";
import { Clickable } from "#/atoms/clickable";
import { iconSize } from "#/atoms/icon";
import { dock } from "#/families/dock";
import { cn } from "#/lib/cn";
import { DropdownMenu } from "#/ui/dropdown-menu";
import TabOverflowTrigger from "./dockable-tab-overflow-trigger.vue";

// TabOverflowMenu — the overflow trigger as a DropdownMenu of the hidden
// tabs, of a tabset or a border (`node`). Choosing one runs `tab.select`,
// which brings it into the strip. Every attribute goes to the trigger; the
// default slot (`{ state }`) is the trigger's content, the count and a
// chevron unless given, as React's `children`.
//
// React nests the other way round (DropdownMenu.Trigger renders
// TabOverflowTrigger). In Vue a part's template ref is its component, whose
// element is its root's: a TabOverflowTrigger drawn through its `#render`
// slot has a fragment for a root, so the menu would anchor to no element.
// Here the trigger's `#render` slot draws the menu's Trigger, as a Clickable
// — the same button, look, name and content as TabOverflowTrigger's own —
// and each primitive's ref reaches the button.
defineOptions({ inheritAttrs: false });

const props = defineProps<{
    node: TabContainer<T>;
    class?: HTMLAttributes["class"];
}>();

const { model } = useDockable<T>();
const { hiddenTabs } = useTabOverflow<T>(() => props.node);

// The trigger's props, without its `data-slot`: the button is the menu's
// trigger (`dropdown-menu-trigger`), as React's is.
function asMenuTrigger(button: Record<string, unknown>) {
    const { "data-slot": _, ...rest } = button;
    return rest;
}
</script>

<template>
    <DropdownMenu.Root>
        <TabOverflowTrigger v-bind="$attrs" :class="cn(props.class)">
            <template #render="{ props: button, state }">
                <DropdownMenu.Trigger
                    :as="Clickable.Button"
                    variant="ghost"
                    size="sm"
                    v-bind="asMenuTrigger(button)"
                    :aria-label="
                        (button['aria-label'] as string | undefined) ??
                        `${state.hiddenTabs.length} more tabs`
                    "
                ><slot :state="state">{{ state.hiddenTabs.length }}<ChevronDownIcon :class="iconSize.buttonSm" /></slot></DropdownMenu.Trigger>
            </template>
        </TabOverflowTrigger>
        <DropdownMenu.Content align="end">
            <DropdownMenu.Item
                v-for="tab in hiddenTabs"
                :key="tab.id"
                @click="model.run('tab.select', { tabId: tab.id })"
            >
                <span :class="dock.tabLabel()">{{ tab.label }}</span>
            </DropdownMenu.Item>
        </DropdownMenu.Content>
    </DropdownMenu.Root>
</template>
