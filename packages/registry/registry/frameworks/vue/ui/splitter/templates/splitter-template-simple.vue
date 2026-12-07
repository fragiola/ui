<script setup lang="ts" generic="T extends SplitterTypes = AnyTypes">
import type { AnyTypes, GroupProps, SplitterTypes } from "@fragiola/splitter-vue";
import { Comment, Fragment, type HTMLAttributes, type VNode } from "vue";
import SplitterGrip from "../splitter-grip.vue";
import SplitterGroup from "../splitter-group.vue";
import SplitterSeparator from "../splitter-separator.vue";

// Splitter.Template.Simple — a split view in one line, so a page does not
// place a separator between every pair of panels by hand:
//
//   <Splitter.Template.Simple class="h-80">
//       <Splitter.Panel id="files" default-size="25%" min-size="10rem" collapsible>…</Splitter.Panel>
//       <Splitter.Panel id="editor">…</Splitter.Panel>
//   </Splitter.Template.Simple>
//
// A group of the panels it is given, with a separator and its grip between
// each pair. Every node of the default slot is a panel (a `v-if` that is
// false is skipped and a `v-for` is flattened, so a conditional panel just
// works); a panel that holds another Template.Simple nests it. Sizes,
// constraints and collapsing are the panels' own props. It is assembled
// from the `Splitter.*` parts and nothing else: a layout that outgrows it
// copies this file and edits the parts. Other templates are examples to
// copy, never registry code.
//
// The template rules (the same as React's): no style of its own, no
// appearance props, one `class` going to the Group. Group's own props —
// orientation, v-model:layout, default-layout, @layout-change,
// @layout-commit, disabled, model, splitter-ref, keyboard-step,
// reset-on-double-click… — are behaviour and fall through to it. Props:
// the default slot (the panels) and `class`.
//
// Accessible names are the parts' English default ("Resize"); a page that
// needs one name per separator composes the parts.
const props = defineProps<{
    id?: GroupProps<T>["id"];
    class?: HTMLAttributes["class"];
}>();

const slots = defineSlots<{
    /** The panels, in order: `Splitter.Panel`s. */
    default?: () => VNode[];
}>();

/** The slot's nodes as a flat list: fragments opened, comments and text skipped. */
function flatten(nodes: VNode[]): VNode[] {
    return nodes.flatMap((node) => {
        if (node.type === Fragment) {
            return flatten(Array.isArray(node.children) ? (node.children as VNode[]) : []);
        }
        if (node.type === Comment || typeof node.type === "symbol") return [];
        return [node];
    });
}
</script>

<template>
    <SplitterGroup :id="props.id" :class="props.class">
        <template v-for="(panel, index) in flatten(slots.default?.() ?? [])" :key="panel.key ?? index">
            <SplitterSeparator v-if="index > 0">
                <SplitterGrip />
            </SplitterSeparator>
            <component :is="panel" />
        </template>
    </SplitterGroup>
</template>
