<script setup lang="ts">
import { type FieldName, type Scalar, useFieldFilter } from "@fragiola/pivot-table-vue";
import { FunnelIcon } from "@lucide/vue";
import type { HTMLAttributes } from "vue";
import { Clickable } from "#/atoms/clickable";
import { Input } from "#/atoms/fields";
import { pivot } from "#/families/pivot";
import { cn } from "#/lib/cn";
import { Checkbox } from "#/ui/checkbox";
import { Field } from "#/ui/field";
import { Popover } from "#/ui/popover";
import { keyLabel } from "../labels";

// FieldFilter — a field's filter, on the registry's Popover: a funnel button
// that opens its search (Field + Input), its values with their counts as
// check boxes (Checkbox), "Only" beside each, and "Show all" — wired by the
// package's `useFieldFilter` (`filter.toggle-value`, `filter.only`,
// `filter.clear`; the search narrows the list, never the filter). The
// button is `checked` while a filter applies to the field.
//
// Put it inside its Field, after its label. Give it the field's `label`,
// which names the button ("Filter Region") and titles the popover — the
// name unless given.
const props = defineProps<{
    /** The field. */
    field: FieldName;
    /** The field's label (default: its name). */
    label?: string | undefined;
    class?: HTMLAttributes["class"];
}>();

const COUNT = new Intl.NumberFormat();

const { state, toggle, only, clear, setSearch } = useFieldFilter(() => props.field);
const name = (): string => props.label ?? String(props.field);
const valueKey = (value: Scalar): string => String(value);
</script>

<template>
    <Popover.Root>
        <Popover.Trigger
            :as="Clickable.Button"
            variant="icon"
            shape="square"
            size="xs"
            :data-checked="state.filtered ? '' : undefined"
            :aria-label="`Filter ${name()}`"
            :class="cn(pivot.filterTrigger(), props.class)"
        >
            <FunnelIcon aria-hidden="true" />
        </Popover.Trigger>
        <Popover.Content :class="pivot.filterContent()">
            <Popover.Title>{{ name() }}</Popover.Title>
            <Field.Root>
                <Field.Row>
                    <Input
                        :aria-label="`Search ${name()}`"
                        placeholder="Search"
                        :value="state.search"
                        @update:value="(text: string) => setSearch(text)"
                    />
                </Field.Row>
            </Field.Root>
            <div :class="pivot.filterValues()">
                <div v-for="item in state.values" :key="valueKey(item.value)" :class="pivot.filterValue()">
                    <Field.ChoiceRoot>
                        <Checkbox.Root :checked="item.included" @update:checked="() => toggle(item.value)">
                            <Checkbox.Indicator />
                        </Checkbox.Root>
                        <Field.Label
                            >{{ keyLabel(item.value) }} <span :class="pivot.count()">{{ COUNT.format(item.count) }}</span></Field.Label
                        >
                    </Field.ChoiceRoot>
                    <Clickable.Button
                        variant="ghost"
                        size="sm"
                        :aria-label="`Only ${keyLabel(item.value)}`"
                        @click="() => only(item.value)"
                    >
                        Only
                    </Clickable.Button>
                </div>
            </div>
            <Clickable.Button variant="outline" size="sm" :disabled="!state.filtered" @click="clear">
                Show all
            </Clickable.Button>
        </Popover.Content>
    </Popover.Root>
</template>
