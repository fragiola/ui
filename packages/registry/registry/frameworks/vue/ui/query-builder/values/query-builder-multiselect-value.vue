<script setup lang="ts">
import { computed, type HTMLAttributes } from "vue";
import { field } from "#/families/field";
import { query } from "#/families/query";
import { cn } from "#/lib/cn";
import { Combobox } from "#/ui/combobox";
import { flatOptions, optionLabel } from "../labels";
import type { TextValueProps } from "./text-value";

// MultiselectValue — several of a field's values (`in`, `notIn` on a
// `select` field): the registry's multiple Combobox, each chosen value a
// chip with its remove button, the input filtering the options. As
// SelectValue, it holds each option's place and the rule gets the values
// themselves.
//
// `class` again here: the part's own, merged with cn().
const props = defineProps<
    TextValueProps & { class?: HTMLAttributes["class"] }
>();

const options = computed(() => flatOptions(props.state.options));
const items = computed(() =>
    options.value.map((option, index) => ({
        value: String(index),
        label: optionLabel(option),
    })),
);
const value = computed(() => {
    const chosen = Array.isArray(props.state.value) ? props.state.value : [];
    return items.value
        .filter((_, index) =>
            chosen.some((each) => Object.is(each, options.value[index]?.value)),
        )
        .map((item) => item.value);
});
const labelOf = (index: string) => items.value[Number(index)]?.label ?? index;
// the part's attributes on the box; its input is named, not marked
const attributes = computed(() => {
    const {
        disabled: _disabled,
        "aria-invalid": _invalid,
        ...rest
    } = props.control;
    return rest;
});

function onValueChange(next: unknown) {
    props.set(
        (next as string[]).flatMap((index) => {
            const option = options.value[Number(index)];
            return option ? [option.value] : [];
        }),
    );
}
</script>

<template>
    <Combobox.Root
        multiple
        :items="items"
        :value="value"
        :disabled="props.state.disabled"
        @update:value="onValueChange"
    >
        <Combobox.Chips v-bind="attributes" :class="cn(field.row(), query.chips(), query.value(), props.class)">
            <Combobox.Value v-slot="{ value: values }: { value: string[] }">
                <Combobox.Chip v-for="index in values" :key="index">
                    {{ labelOf(index) }}
                    <Combobox.ChipRemove :aria-label="`Remove ${labelOf(index)}`" />
                </Combobox.Chip>
                <Combobox.Input :aria-label="props.name" />
            </Combobox.Value>
        </Combobox.Chips>
        <Combobox.Content>
            <Combobox.List v-slot="{ entry: item }: { entry: { value: string; label: string } }">
                <Combobox.Item :key="item.value" :value="item.value">{{ item.label }}</Combobox.Item>
            </Combobox.List>
            <Combobox.Empty>No match.</Combobox.Empty>
        </Combobox.Content>
    </Combobox.Root>
</template>
