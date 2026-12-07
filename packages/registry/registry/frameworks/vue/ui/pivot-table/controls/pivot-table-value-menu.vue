<script setup lang="ts">
import { type FieldName, useValueControls } from "@fragiola/pivot-table-vue";
import { ChevronDownIcon, TrashIcon } from "@lucide/vue";
import { computed, type HTMLAttributes } from "vue";
import { Clickable } from "#/atoms/clickable";
import { pivot } from "#/families/pivot";
import { cn } from "#/lib/cn";
import { Field } from "#/ui/field";
import { Popover } from "#/ui/popover";
import { Select } from "#/ui/select";
import { aggregatorLabel, type FieldLabels, fieldLabel, valueLabel } from "../labels";

// ValueMenu — a value's menu, on the registry's Popover: its label ("Sum of
// Revenue") and a chevron open its aggregator (Select) and the fields it
// reads (a Select per input of the aggregator), and "Remove" — wired by the
// package's `useValueControls` (`value.set-aggregator`, `value.set-fields`,
// `value.remove`).
//
// Put it inside its Value. Give it the field configs with their labels
// (`{ name, label }`), which name the fields and the value; the aggregators
// are named by their English defaults (../labels.ts).
const props = defineProps<{
    /** The value. */
    valueId: string;
    /** The field configs, for their labels (`{ name, label }`). */
    fields?: FieldLabels | undefined;
    class?: HTMLAttributes["class"];
}>();

const { state, setAggregator, setFields, remove } = useValueControls(() => props.valueId);

// the value, `undefined` once it is gone (the menu renders nothing then)
const value = computed(() => state.value.value);
const label = computed(() => (value.value ? valueLabel(props.fields, value.value) : ""));
// one picker per input of the aggregator, in order
const inputs = computed(() =>
    Array.from({ length: state.value.aggregator?.inputs ?? 0 }, (_, input) => input),
);
const aggregators = computed(() =>
    state.value.aggregators.map((each) => ({
        value: each.id,
        label: aggregatorLabel(each.id),
    })),
);
const options = computed(() =>
    state.value.fields.map((each) => ({
        value: each.name as string,
        label: fieldLabel(props.fields, each.name),
    })),
);

function onAggregator(next: unknown) {
    if (typeof next === "string") setAggregator(next);
}

function onField(input: number, next: unknown) {
    if (typeof next !== "string" || !value.value) return;
    const read = [...value.value.fields];
    read[input] = next as FieldName;
    setFields(read);
}
</script>

<template>
    <Popover.Root v-if="value">
        <Popover.Trigger :as="Clickable.Button" variant="ghost" size="xs" :class="cn(pivot.valueTrigger(), props.class)">
            <span :class="pivot.fieldLabel()">{{ label }}</span>
            <ChevronDownIcon aria-hidden="true" />
        </Popover.Trigger>
        <Popover.Content :class="pivot.valueContent()">
            <Popover.Title>{{ label }}</Popover.Title>
            <Field.Root :class="pivot.valuePicker()">
                <Field.Label>Aggregator</Field.Label>
                <Select.Root :items="aggregators" :value="value.aggregator" @update:value="onAggregator">
                    <Select.Trigger>
                        <Select.Value />
                    </Select.Trigger>
                    <Select.Content>
                        <Select.Item v-for="item in aggregators" :key="item.value" :value="item.value">{{ item.label }}</Select.Item>
                    </Select.Content>
                </Select.Root>
            </Field.Root>
            <Field.Root v-for="input in inputs" :key="input" :class="pivot.valuePicker()">
                <Field.Label>{{ inputs.length > 1 ? `Field ${input + 1}` : "Field" }}</Field.Label>
                <Select.Root
                    :items="options"
                    :value="value.fields[input] ?? null"
                    @update:value="(next: unknown) => onField(input, next)"
                >
                    <Select.Trigger>
                        <Select.Value />
                    </Select.Trigger>
                    <Select.Content>
                        <Select.Item v-for="item in options" :key="item.value" :value="item.value">{{ item.label }}</Select.Item>
                    </Select.Content>
                </Select.Root>
            </Field.Root>
            <Clickable.Button variant="outline" size="sm" :class="pivot.valueRemove()" @click="remove">
                <TrashIcon aria-hidden="true" />Remove
            </Clickable.Button>
        </Popover.Content>
    </Popover.Root>
</template>
