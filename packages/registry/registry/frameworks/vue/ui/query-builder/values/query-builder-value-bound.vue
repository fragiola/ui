<script setup lang="ts">
import type { JsonValue, RuleValueState } from "@fragiola/query-builder-vue";
import type { HTMLAttributes } from "vue";
import { Input } from "#/atoms/fields";
import { cn } from "#/lib/cn";
import { Field } from "#/ui/field";

// Bound — one input of a TextValue: the registry's Input inside a Field
// frame (rule 3: the frame is the box, `data-invalid` turns it danger). A
// number is kept a number (an empty field is `null`, which the package
// calls invalid), a date an ISO day (`2026-12-05`), as `<input
// type="date">` gives it. Not exported (React's is a function of
// text-value.tsx).
const props = defineProps<{
    state: RuleValueState;
    control: Record<string, unknown>;
    value: JsonValue | undefined;
    name: string;
    class?: HTMLAttributes["class"];
}>();

const emit = defineEmits<{ change: [value: JsonValue] }>();

const INPUT_TYPE = { text: "text", number: "number", date: "date" } as const;

/** What an input's text is as the field's value. */
function parsedValue(
    editor: RuleValueState["editor"],
    text: string,
): JsonValue {
    if (editor !== "number") return text;
    if (text.trim() === "") return null;
    const number = Number(text);
    return Number.isFinite(number) ? number : text;
}

const textOf = (value: JsonValue | undefined) =>
    value === null || value === undefined ? "" : String(value);
</script>

<template>
    <Field.Root :invalid="props.state.invalid" :disabled="props.state.disabled" :class="cn(props.class)">
        <Field.Row>
            <Input
                v-bind="props.control"
                :type="INPUT_TYPE[props.state.editor as keyof typeof INPUT_TYPE] ?? 'text'"
                :aria-label="props.name"
                :value="textOf(props.value)"
                @update:value="(text: string) => emit('change', parsedValue(props.state.editor, text))"
            />
        </Field.Row>
    </Field.Root>
</template>
