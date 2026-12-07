<script setup lang="ts">
import type { JsonValue } from "@fragiola/query-builder-vue";
import { computed, type HTMLAttributes } from "vue";
import { query } from "#/families/query";
import { cn } from "#/lib/cn";
import { TagsInput } from "#/ui/tags-input";
import type { TextValueProps } from "./text-value";

// ListValue — a list of typed values (`in`, `notIn` on text, a number or a
// date): the registry's Tags Input, each value a chip — Enter or a comma
// adds what is typed, Backspace removes the last. Numbers are kept numbers
// (a text that is not one stays text, which the package calls invalid). An
// invalid rule turns it danger by palette inheritance from the rule.
//
// `class` again here: the part's own, merged with cn().
const props = defineProps<
    TextValueProps & { class?: HTMLAttributes["class"] }
>();

const values = computed(() =>
    Array.isArray(props.state.value) ? props.state.value : [],
);
// the part's attributes on the box; its input is named, not marked
const attributes = computed(() => {
    const {
        disabled: _disabled,
        "aria-invalid": _invalid,
        ...rest
    } = props.control;
    return rest;
});

function onValueChange(tags: string[]) {
    props.set(
        tags.map((tag): JsonValue => {
            if (props.state.editor !== "number") return tag;
            const number = Number(tag);
            return tag.trim() !== "" && Number.isFinite(number) ? number : tag;
        }),
    );
}
</script>

<template>
    <TagsInput.Template.Simple
        v-bind="attributes"
        :aria-label="props.name"
        :disabled="props.state.disabled"
        :value="values.map((value) => String(value))"
        :class="cn(query.value(), props.class)"
        @update:value="onValueChange"
    />
</template>
