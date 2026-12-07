<script setup lang="ts">
import type { EditorProps } from "@fragiola/data-grid-vue";
import {
    type HTMLAttributes,
    type InputTypeHTMLAttribute,
    onMounted,
    watch,
} from "vue";
import { Input } from "#/atoms/fields";
import { sheet } from "#/families/sheet";
import { cn } from "#/lib/cn";
import { Field } from "#/ui/field";

// A text editor for an edited cell (editing()): what a column's
// `renderEditCell` returns, given the props it receives —
//
//   renderEditCell: (props) => h(DataGrid.CellEditor, props)
//
// The registry's Input in a Field frame (rule 3), as large as its cell. It
// shows the draft and changes it as you type; an edit started by typing
// starts from that key, as a spreadsheet does. The keys are the package's:
// Enter commits and moves down, Tab commits and moves across, Escape
// cancels, a press outside commits. `invalid` marks the field danger and
// keeps Enter and Tab from committing; a press outside still commits, so
// the app's `onCellEdit` checks the value it writes. The field carries the
// edit's editor attribute (`editorProps`), so the grid knows it as this
// edit's. Named after its column unless given an `aria-label`. The value
// committed is the draft, a string: the app's `onCellEdit` writes it into
// its rows. The edit's other props (`onCommit`, `onCancel`, the row…) are
// taken and left unused, as in React.
defineOptions({ inheritAttrs: false });

const props = withDefaults(
    defineProps<{
        value: unknown;
        startKey: string | undefined;
        onChange: (value: unknown) => void;
        editorProps: EditorProps;
        /** The edited column: what names the field. */
        column: { readonly key: string; readonly name?: string | undefined };
        /**
         * The draft is refused: the field turns danger, and Enter and Tab keep
         * the edit open (Escape still cancels it). A press or focus outside the
         * cell still commits (the package's rule): check the value where your
         * `onCellEdit` writes it too.
         */
        invalid?: boolean | undefined;
        /** The input's type: "text" unless given ("number", "email", "date"…). */
        type?: InputTypeHTMLAttribute | undefined;
        class?: HTMLAttributes["class"];
    }>(),
    { invalid: false, type: "text", class: undefined },
);

function start(key: string | undefined) {
    if (key !== undefined) props.onChange(key);
}
onMounted(() => start(props.startKey));
watch(() => props.startKey, start);

function keydown(event: KeyboardEvent) {
    // its own keys run before the grid's: a refused draft is never committed
    if (props.invalid && (event.key === "Enter" || event.key === "Tab")) {
        event.preventDefault();
    }
}
</script>

<template>
    <Field.Root
        data-slot="data-grid-cell-editor"
        v-bind="props.editorProps"
        :invalid="props.invalid"
        :class="sheet.editor()"
    >
        <Field.Row :class="sheet.editorFrame()">
            <Input
                :type="props.type"
                :aria-label="props.column.name ?? props.column.key"
                :aria-invalid="props.invalid || undefined"
                :value="String(props.value ?? '')"
                :class="cn(sheet.editorControl(), props.class)"
                @update:value="(text: string) => props.onChange(text)"
                @keydown="keydown"
            />
        </Field.Row>
    </Field.Root>
</template>
