<script setup lang="ts">
import type { AnyTypes, ItemOf } from "@fragiola/tree-vue";
import type { HTMLAttributes } from "vue";
import TreeRoot from "../tree-root.vue";
import TreeTemplateSimpleBody from "./tree-template-simple-body.vue";

// Tree.Template.Simple — a whole tree in one line, from a model (or a
// document and its features) and, optionally, how an item looks:
//
//   const features = [selection({ mode: "multiple" }), dragAndDrop()] as const;
//   <Tree.Template.Simple :default-tree="json" :features="features" aria-label="Project files">
//       <template #icon="{ item }"><FolderIcon v-if="item.kind === 'folder'" /><FileIcon v-else /></template>
//   </Tree.Template.Simple>
//
// Every item, its toggle and its group, recursively, and the live region.
// The rest follows the features the model has installed — read from the
// model (`model.get("features")`), never from an appearance prop:
//   drag-and-drop / foreign-drop  the drop indicator
//   checkboxes                    a check box in each row
//   rename                        the rename field (F2)
//   async-children                the loading and load-error rows, with Retry
//                                 (not in a virtualized tree: its rows'
//                                 sizes are the window's)
//   virtualization                the rows in view, flat (no groups)
// Selection, type-ahead and the keyboard need no part: they are the
// package's. It is assembled from the `Tree.*` parts and nothing else: a
// tree that outgrows it copies this file and edits the parts. Other
// templates are examples to copy, never registry code.
//
// The template rules (the same as React's): no style of its own, no
// appearance props, one `class` going to the Root (its size and scroll, and
// the palette channel). React's `label`, `icon` and `empty` are the scoped
// slots `#label="{ item }"` and `#icon="{ item }"` and the `empty` prop (or
// `#empty` slot). Root's own props — model, default-tree, features,
// aria-label, the v-model lists, load-children, announce, key-map,
// expand-on-click, tree-ref… — are behaviour and fall through to it.
//
// Names: each item is named by its label (`aria-label`), so a parent's name
// is not its children's text; the tree's name is the consumer's
// (`aria-label` or `aria-labelledby`). The rows' words are the parts'
// English defaults.
const props = defineProps<{
    /** What an empty tree shows: "No items" unless given. */
    empty?: string;
    class?: HTMLAttributes["class"];
}>();

defineSlots<{
    /** An item's label, in its row: its `label` unless given (keep that text: it is the item's name). */
    label?: (scope: { item: ItemOf<AnyTypes> }) => unknown;
    /** An icon before the label (decorative: give it `aria-hidden`). */
    icon?: (scope: { item: ItemOf<AnyTypes> }) => unknown;
    /** What an empty tree shows, in place of the `empty` text. */
    empty?: () => unknown;
}>();
</script>

<template>
    <TreeRoot :class="props.class">
        <TreeTemplateSimpleBody :empty="props.empty">
            <template v-if="$slots.icon" #icon="scope"><slot name="icon" v-bind="scope" /></template>
            <template v-if="$slots.label" #label="scope"><slot name="label" v-bind="scope" /></template>
            <template v-if="$slots.empty" #empty><slot name="empty" /></template>
        </TreeTemplateSimpleBody>
    </TreeRoot>
</template>
