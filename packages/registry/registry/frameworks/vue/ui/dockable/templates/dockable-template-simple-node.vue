<script setup lang="ts" generic="T extends DockableTypes = AnyTypes">
import type {
    AnyTypes,
    DockableTypes,
    RowNode,
    TabsetNode,
} from "@fragiola/dockable-vue";
import {
    MaximizeTrigger,
    PopoutTrigger,
    Row,
    Tab,
    TabClose,
    TabLabel,
    TabList,
    TabOverflowMenu,
    TabSet,
    TabSetActions,
    TabSetContent,
    TabSetHeader,
} from "../parts";
import Node from "./dockable-template-simple-node.vue";

// A row's child in Dockable.Template.Simple (React's `renderNode` and
// `SimpleTabSet`): a tabset with its header — the tab list, a close button
// on every tab that may close, the overflow menu, the popout and maximize
// buttons — or a nested row, rendered by this same component.
const props = defineProps<{ node: TabsetNode<T> | RowNode<T> }>();
</script>

<template>
    <Row v-if="props.node.type === 'row'" :node="props.node" v-slot="{ node: child }">
        <Node :node="child" />
    </Row>
    <TabSet v-else :node="props.node">
        <TabSetHeader>
            <TabList aria-label="Tabs" v-slot="{ tab }">
                <Tab :node="tab">
                    <TabLabel>{{ tab.label }}</TabLabel>
                    <TabClose :node="tab" />
                </Tab>
            </TabList>
            <TabOverflowMenu :node="props.node" />
            <TabSetActions>
                <PopoutTrigger />
                <MaximizeTrigger :node="props.node" />
            </TabSetActions>
        </TabSetHeader>
        <TabSetContent />
    </TabSet>
</template>
