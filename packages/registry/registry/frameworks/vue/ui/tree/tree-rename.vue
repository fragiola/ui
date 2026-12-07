<script setup lang="ts">
import type { AnyTypes, ItemOf } from "@fragiola/tree-vue";
import { type UseTreeItemRenameOptions, useTreeItemRename } from "@fragiola/tree-vue/rename";
import { type HTMLAttributes, mergeProps, useAttrs } from "vue";
import { Input } from "#/atoms/fields";
import { tree } from "#/families/tree";
import { cn } from "#/lib/cn";
import { Field } from "#/ui/field";

// An item's rename field (the rename() feature; F2 starts it), rendered only
// while the item renames: the registry's Input in a Field frame (rule 3: the
// frame is Field.Row, the control carries no body). It opens with the label,
// focused and selected; Enter commits, Escape cancels. A refused name marks
// the field invalid (`data-invalid` on Field.Root turns it danger). Named
// "Rename <label>" unless given an `aria-label`. Every attribute and
// listener goes to the input; the consumer's listeners run after the
// rename's, never instead of them.
defineOptions({ inheritAttrs: false });

const props = defineProps<{
    /** The item it renames. */
    item: ItemOf<AnyTypes>;
    onRenameError?: UseTreeItemRenameOptions["onRenameError"];
    class?: HTMLAttributes["class"];
}>();

const attrs = useAttrs();
const rename = useTreeItemRename(() => props.item, {
    onRenameError: (error) => props.onRenameError?.(error),
});

const listener = (key: string) => /^on[A-Z]/.test(key);
// what goes on the input: the default name, the consumer's attributes, the
// rename's (which win), then the consumer's listeners after the rename's
function bound(): Record<string, unknown> {
    const { ref: _ref, ...own } = rename.props.value;
    const entries = Object.entries(attrs);
    return mergeProps(
        { "aria-label": `Rename ${props.item.label}` },
        Object.fromEntries(entries.filter(([key]) => !listener(key))),
        own,
        Object.fromEntries(entries.filter(([key]) => listener(key))),
    );
}

// the package's template ref focuses and selects the input element (the
// Input component's root), not the component
function bind(element: unknown) {
    const node = (element as { $el?: unknown } | null)?.$el ?? element;
    rename.props.value.ref(node);
}
</script>

<template>
    <Field.Root v-if="rename.state.value.renaming" data-slot="tree-rename" :invalid="rename.state.value.invalid" :class="tree.rename()">
        <Field.Row :class="tree.renameFrame()">
            <Input :ref="bind" v-bind="bound()" :class="cn(tree.renameInput(), props.class)" />
        </Field.Row>
    </Field.Root>
</template>
