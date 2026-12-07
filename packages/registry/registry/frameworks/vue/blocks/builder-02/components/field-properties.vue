<script setup lang="ts">
import { MousePointerClickIcon, Trash2Icon } from "@lucide/vue";
import { useId } from "vue";
import { Clickable } from "#/atoms/clickable";
import { Input, Textarea } from "#/atoms/fields";
import { FIELD_KINDS, type FormField } from "#/blocks/builder-02/data";
import { Empty } from "#/ui/empty";
import { Field } from "#/ui/field";
import { Switch } from "#/ui/switch";

// The selected field's properties: its label, a placeholder for the text
// kinds, whether it is required, and the options of a dropdown or a radio
// group (one per line). Each change is the field's at once (`@change`):
// the canvas, the preview and the schema follow.
const props = defineProps<{ field: FormField | undefined }>();
const emit = defineEmits<{ change: [field: FormField]; remove: [id: string] }>();

const requiredId = useId();

const change = (patch: Partial<FormField>) => {
    if (props.field) emit("change", { ...props.field, ...patch });
};
const remove = () => {
    if (props.field) emit("remove", props.field.id);
};
</script>

<template>
    <aside :aria-labelledby="`${requiredId}-title`" class="flex flex-col gap-4 p-4">
        <h2 :id="`${requiredId}-title`" class="text-sm font-medium">{{
            props.field ? `${FIELD_KINDS[props.field.kind].title} properties` : "Properties"
        }}</h2>
        <template v-if="props.field">
            <Field.Root>
                <Field.Label>Label</Field.Label>
                <Field.Row>
                    <Field.Body>
                        <Input :value="props.field.label" @update:value="(label: string) => change({ label })" />
                    </Field.Body>
                </Field.Row>
            </Field.Root>
            <Field.Root v-if="FIELD_KINDS[props.field.kind].placeholder">
                <Field.Label>Placeholder</Field.Label>
                <Field.Row>
                    <Field.Body>
                        <Input
                            :value="props.field.placeholder"
                            @update:value="(placeholder: string) => change({ placeholder })"
                        />
                    </Field.Body>
                </Field.Row>
            </Field.Root>
            <Field.Root v-if="FIELD_KINDS[props.field.kind].options">
                <Field.Label>Options</Field.Label>
                <Field.Row>
                    <Field.Body>
                        <Textarea
                            :rows="4"
                            :value="props.field.options.join('\n')"
                            @update:value="(value: string) => change({ options: value.split('\n') })"
                        />
                    </Field.Body>
                </Field.Row>
                <Field.Description>One per line.</Field.Description>
            </Field.Root>
            <Field.ChoiceRoot>
                <Switch.Root
                    :id="requiredId"
                    :checked="props.field.required"
                    @update:checked="(required: boolean) => change({ required })"
                >
                    <Switch.Thumb />
                </Switch.Root>
                <Field.Label :for="requiredId">Required</Field.Label>
            </Field.ChoiceRoot>
            <Clickable.Button
                variant="outline"
                size="sm"
                class="palette-danger self-start"
                @click="remove"
            >
                <Trash2Icon aria-hidden="true" />Remove field</Clickable.Button
            >
        </template>
        <Empty.Root v-else>
            <Empty.Header>
                <Empty.Icon>
                    <MousePointerClickIcon aria-hidden="true" />
                </Empty.Icon>
                <Empty.Title>No field selected</Empty.Title>
                <Empty.Description>Press a field's edit button to change its label, whether it is required and its options.</Empty.Description>
            </Empty.Header>
        </Empty.Root>
    </aside>
</template>
