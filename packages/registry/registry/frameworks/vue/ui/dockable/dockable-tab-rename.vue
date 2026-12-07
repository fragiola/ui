<script setup lang="ts" generic="T extends DockableTypes = AnyTypes">
import {
    type AnyTypes,
    type DockableTypes,
    type TabOf,
    useDockable,
} from "@fragiola/dockable-vue";
import {
    type ComponentPublicInstance,
    type HTMLAttributes,
    onMounted,
    ref,
    useTemplateRef,
} from "vue";
import { Input } from "#/atoms/fields";
import { dock } from "#/families/dock";
import { cn } from "#/lib/cn";
import { Field } from "#/ui/field";

// TabRename — a tab's rename field, the UI Dockable leaves to the app: the
// registry's Input in a Field frame (rule 3: the frame is Field.Row, the
// control carries no body), as Tree's Rename. Render it inside the Tab in
// place of its label while the tab renames — the tab's `@rename-request`
// (F2) or a double click opens it, after `model.can("tab.rename")`. It opens
// with the label, focused and selected; Enter runs `tab.rename` and Escape
// cancels, both giving focus back to the tab; leaving it commits. A name the
// model refuses, or an empty one, marks the field invalid (`data-invalid` on
// Field.Root turns it danger) and keeps it open. Dockable 0.4 keeps an
// editor's keys and pointer inside a tab button: they are not tab keys
// there. Named "Rename <label>" unless given an `aria-label`. `@done` (React's
// `onDone`) is emitted when the editor closes: committed, cancelled or left.
// The class and every other attribute and listener go to the Input; a
// `@keydown` listener runs first, and one that calls `preventDefault()`
// keeps Enter and Escape from acting.
defineOptions({ inheritAttrs: false });

const props = defineProps<{
    /** The tab it renames. */
    node: TabOf<T>;
    class?: HTMLAttributes["class"];
}>();

const emit = defineEmits<{ done: [] }>();

const { model } = useDockable<T>();
const value = ref(props.node.label);
const invalid = ref(false);
// Enter and Escape move focus to the tab, which blurs the field: the blur
// must not commit a second time.
let settled = false;
const root = useTemplateRef<ComponentPublicInstance>("root");

function input(): HTMLInputElement | null {
    const element = root.value?.$el as Element | null | undefined;
    return element?.querySelector("input") ?? null;
}

onMounted(() => {
    input()?.focus();
    input()?.select();
});

function close(refocus: boolean) {
    settled = true;
    const tab = input()?.closest<HTMLElement>("[role=tab]");
    emit("done");
    if (refocus) tab?.focus();
}

// true when the name was taken (or unchanged)
function commit(): boolean {
    const label = value.value.trim();
    if (label === props.node.label) return true;
    const payload = { tabId: props.node.id, label };
    if (label === "" || !model.can("tab.rename", payload)) {
        invalid.value = true;
        return false;
    }
    model.run("tab.rename", payload);
    return true;
}

function onUpdate(next: string) {
    value.value = next;
    invalid.value = false;
}

function onKeyDown(event: KeyboardEvent) {
    if (event.defaultPrevented) return;
    if (event.key === "Enter") {
        event.preventDefault();
        if (commit()) close(true);
    } else if (event.key === "Escape") {
        event.preventDefault();
        close(true);
    }
}

function onBlur() {
    if (settled) return;
    // a refused name is dropped when the field is left
    commit();
    close(false);
}
</script>

<template>
    <Field.Root
        ref="root"
        data-slot="dockable-tab-rename"
        :invalid="invalid"
        :class="dock.tabRename()"
    >
        <Field.Row :class="dock.tabRenameFrame()">
            <Input
                :aria-label="`Rename ${props.node.label}`"
                v-bind="$attrs"
                :value="value"
                :class="cn(dock.tabRenameInput(), props.class)"
                @update:value="onUpdate"
                @keydown="onKeyDown"
                @blur="onBlur"
            />
        </Field.Row>
    </Field.Root>
</template>
