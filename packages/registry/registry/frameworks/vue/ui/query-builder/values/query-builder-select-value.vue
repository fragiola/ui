<script setup lang="ts">
import type { FieldOption } from "@fragiola/query-builder-vue";
import { computed, type HTMLAttributes } from "vue";
import { query } from "#/families/query";
import { cn } from "#/lib/cn";
import { Select } from "#/ui/select";
import { flatOptions, optionLabel } from "../labels";
import type { TextValueProps } from "./text-value";

// SelectValue — one of a field's values (a `select` field, or another field
// to compare with): the registry's Select over its options, each shown by
// its `label` (else its value), groups flattened. An option's value is any
// JSON scalar, so the Select holds each option's place and the rule gets the
// value itself. `optionText` names an option that has no label of its own:
// the field's label for another field.
const props = defineProps<
    TextValueProps & {
        optionText?: (option: FieldOption) => string;
        class?: HTMLAttributes["class"];
    }
>();

const options = computed(() => flatOptions(props.state.options));
const items = computed(() =>
    options.value.map((option, index) => ({
        value: String(index),
        label: (props.optionText ?? optionLabel)(option),
    })),
);
const index = computed(() =>
    options.value.findIndex((option) =>
        Object.is(option.value, props.state.value),
    ),
);

function onValueChange(next: unknown) {
    const option = options.value[Number(next)];
    if (next != null && option) props.set(option.value);
}
</script>

<template>
    <Select.Root
        :items="items"
        :value="index < 0 ? null : String(index)"
        :disabled="props.state.disabled"
        @update:value="onValueChange"
    >
        <Select.Trigger v-bind="props.control" :aria-label="props.name" :class="cn(query.valueSelect(), props.class)">
            <Select.Value placeholder="Choose…" />
        </Select.Trigger>
        <Select.Content>
            <Select.Item v-for="item in items" :key="item.value" :value="item.value">{{ item.label }}</Select.Item>
        </Select.Content>
    </Select.Root>
</template>
