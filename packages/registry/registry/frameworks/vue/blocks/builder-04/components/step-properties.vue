<script setup lang="ts">
import type { FlowNode } from "@fragiola/flow-vue";
import { MousePointerClickIcon, Trash2Icon } from "@lucide/vue";
import { type ComponentPublicInstance, computed, useId, useTemplateRef } from "vue";
import { Clickable } from "#/atoms/clickable";
import { Input } from "#/atoms/fields";
import { iconOf } from "#/blocks/builder-04/components/step-format";
import StepIcon from "#/blocks/builder-04/components/step-icon.vue";
import {
    ACTION_APPS,
    CONDITION_FIELDS,
    CONDITION_OPERATORS,
    DELAY_UNITS,
    KINDS,
    TRIGGER_SOURCES,
    type WorkflowTypes,
} from "#/blocks/builder-04/data";
import { Empty } from "#/ui/empty";
import { Field } from "#/ui/field";
import { NumberField } from "#/ui/number-field";
import { Select } from "#/ui/select";
import { Switch } from "#/ui/switch";

type Node = FlowNode<WorkflowTypes>;
// A shallow patch of the selected step's data.
type Patch = Record<string, string | number | boolean>;

const titles = <K extends string>(record: Record<K, { title: string }>): Record<K, string> =>
    Object.fromEntries(Object.entries(record).map(([key, value]) => [key, (value as { title: string }).title])) as Record<
        K,
        string
    >;

const SOURCE_TITLES = titles(TRIGGER_SOURCES);
const APP_TITLES = titles(ACTION_APPS);

// The selected step's properties: its name, the fields of its kind (where a
// trigger starts, which app an action uses and on what, a condition's
// field and test, a pair of selects, and the value it compares, a delay's
// length and unit), and whether it is on (a step that is off is skipped by
// a run). Every change is the step's at once: the card on the canvas and
// the JSON follow. React's `onChange` and `onRemove` are the `change` and
// `remove` events; its `nameRef` is `focusName()`, exposed.
const props = defineProps<{
    /** the selected steps (the panel edits one) */
    selected: readonly Node[];
}>();
const emit = defineEmits<{ change: [nodeId: string, patch: Patch]; remove: [nodeId: string] }>();

const titleId = useId();
const enabledId = useId();
const node = computed(() => (props.selected.length === 1 ? props.selected[0] : undefined));

const name = useTemplateRef<ComponentPublicInstance>("name");
defineExpose({
    focusName: () => (name.value?.$el as HTMLInputElement | undefined)?.focus(),
});

const change = (patch: Patch) => {
    if (node.value) emit("change", node.value.id, patch);
};
const choose = (key: string, value: string | null) => change({ [key]: String(value) });
</script>

<template>
    <aside :aria-labelledby="titleId" class="@container flex flex-col gap-4 p-4">
        <h2 :id="titleId" class="flex items-center gap-2 text-sm font-medium">
            <template v-if="node"><StepIcon :kind="node.type" :icon="iconOf(node)" />{{ KINDS[node.type].title }} properties</template>
            <template v-else>Properties</template>
        </h2>
        <template v-if="node">
            <Field.Root>
                <Field.Label>Name</Field.Label>
                <Field.Row>
                    <Field.Body>
                        <Input ref="name" :value="node.data.label" @update:value="(label: string) => change({ label })" />
                    </Field.Body>
                </Field.Row>
            </Field.Root>
            <template v-if="node.type === 'trigger'">
                <Field.Root>
                    <Field.Label>Starts on</Field.Label>
                    <Select.Root :items="SOURCE_TITLES" :value="node.data.source" @update:value="(next: string | null) => choose('source', next)">
                        <Select.Trigger class="w-full">
                            <Select.Value />
                        </Select.Trigger>
                        <Select.Content>
                            <Select.Item v-for="(title, key) in SOURCE_TITLES" :key="key" :value="key">{{ title }}</Select.Item>
                        </Select.Content>
                    </Select.Root>
                </Field.Root>
                <Field.Root>
                    <Field.Label>{{ TRIGGER_SOURCES[node.data.source].detail }}</Field.Label>
                    <Field.Row>
                        <Field.Body>
                            <Input :value="node.data.detail" @update:value="(detail: string) => change({ detail })" />
                        </Field.Body>
                    </Field.Row>
                </Field.Root>
            </template>
            <template v-else-if="node.type === 'action'">
                <Field.Root>
                    <Field.Label>App</Field.Label>
                    <Select.Root :items="APP_TITLES" :value="node.data.app" @update:value="(next: string | null) => choose('app', next)">
                        <Select.Trigger class="w-full">
                            <Select.Value />
                        </Select.Trigger>
                        <Select.Content>
                            <Select.Item v-for="(title, key) in APP_TITLES" :key="key" :value="key">{{ title }}</Select.Item>
                        </Select.Content>
                    </Select.Root>
                </Field.Root>
                <Field.Root>
                    <Field.Label>{{ ACTION_APPS[node.data.app].target }}</Field.Label>
                    <Field.Row>
                        <Field.Body>
                            <Input :value="node.data.target" @update:value="(target: string) => change({ target })" />
                        </Field.Body>
                    </Field.Row>
                </Field.Root>
            </template>
            <template v-else-if="node.type === 'condition'">
                <div class="grid grid-cols-1 gap-3 @xs:grid-cols-2">
                    <Field.Root>
                        <Field.Label>Field</Field.Label>
                        <Select.Root :items="CONDITION_FIELDS" :value="node.data.field" @update:value="(next: string | null) => choose('field', next)">
                            <Select.Trigger class="w-full">
                                <Select.Value />
                            </Select.Trigger>
                            <Select.Content>
                                <Select.Item v-for="(title, key) in CONDITION_FIELDS" :key="key" :value="key">{{ title }}</Select.Item>
                            </Select.Content>
                        </Select.Root>
                    </Field.Root>
                    <Field.Root>
                        <Field.Label>Test</Field.Label>
                        <Select.Root
                            :items="CONDITION_OPERATORS"
                            :value="node.data.operator"
                            @update:value="(next: string | null) => choose('operator', next)"
                        >
                            <Select.Trigger class="w-full">
                                <Select.Value />
                            </Select.Trigger>
                            <Select.Content>
                                <Select.Item v-for="(title, key) in CONDITION_OPERATORS" :key="key" :value="key">{{ title }}</Select.Item>
                            </Select.Content>
                        </Select.Root>
                    </Field.Root>
                </div>
                <Field.Root>
                    <Field.Label>Value</Field.Label>
                    <Field.Row>
                        <Field.Body>
                            <Input :value="node.data.value" @update:value="(value: string) => change({ value })" />
                        </Field.Body>
                    </Field.Row>
                </Field.Root>
                <p class="text-xs text-palette-accent/85">Yes leads on from the step's bottom left handle, no from its bottom right one.</p>
            </template>
            <div v-else-if="node.type === 'delay'" class="grid grid-cols-1 gap-3 @xs:grid-cols-2">
                <Field.Root>
                    <Field.Label>Wait for</Field.Label>
                    <NumberField.Root
                        :value="node.data.amount"
                        :min="1"
                        :max="90"
                        @update:value="
                            (amount: number | null) => {
                                if (amount !== null) change({ amount });
                            }
                        "
                    >
                        <NumberField.Group>
                            <NumberField.Decrement />
                            <Field.Body>
                                <NumberField.Input />
                            </Field.Body>
                            <NumberField.Increment />
                        </NumberField.Group>
                    </NumberField.Root>
                </Field.Root>
                <Field.Root>
                    <Field.Label>Unit</Field.Label>
                    <Select.Root :items="DELAY_UNITS" :value="node.data.unit" @update:value="(next: string | null) => choose('unit', next)">
                        <Select.Trigger class="w-full">
                            <Select.Value />
                        </Select.Trigger>
                        <Select.Content>
                            <Select.Item v-for="(title, key) in DELAY_UNITS" :key="key" :value="key">{{ title }}</Select.Item>
                        </Select.Content>
                    </Select.Root>
                </Field.Root>
            </div>
            <Field.ChoiceRoot>
                <Switch.Root :id="enabledId" :checked="node.data.enabled" @update:checked="(enabled: boolean) => change({ enabled })">
                    <Switch.Thumb />
                </Switch.Root>
                <Field.Label :for="enabledId">Step is on</Field.Label>
            </Field.ChoiceRoot>
            <Clickable.Button variant="outline" size="sm" class="palette-danger self-start" @click="emit('remove', node.id)">
                <Trash2Icon aria-hidden="true" />Delete step
            </Clickable.Button>
        </template>
        <Empty.Root v-else>
            <Empty.Header>
                <Empty.Icon>
                    <MousePointerClickIcon aria-hidden="true" />
                </Empty.Icon>
                <Empty.Title>{{ props.selected.length > 1 ? `${props.selected.length} steps selected` : "No step selected" }}</Empty.Title>
                <Empty.Description>Select one step on the canvas to change its name, its settings and whether it is on.</Empty.Description>
            </Empty.Header>
        </Empty.Root>
    </aside>
</template>
