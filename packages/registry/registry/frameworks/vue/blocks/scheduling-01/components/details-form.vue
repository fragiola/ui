<script setup lang="ts">
import { ref } from "vue";
import { Clickable } from "#/atoms/clickable";
import { Input, Textarea } from "#/atoms/fields";
import { Text } from "#/atoms/text";
import {
    bookMeeting,
    type Guest,
    guestErrors,
    type Slot,
} from "#/blocks/scheduling-01/data";
import { Field } from "#/ui/field";
import { Form } from "#/ui/form";
import { Spinner } from "#/ui/spinner";

const FIELDS = ["name", "email", "notes"] as const;

// The second stage: the guest's name, email and what they want to talk
// about. Confirm checks them, says what is wrong under each and moves the
// focus to the first; a valid booking waits on `bookMeeting` and emits
// `booked`. Back keeps what was typed and the slot.
const props = defineProps<{ guest: Guest; slot: Slot }>();
const emit = defineEmits<{ change: [guest: Guest]; back: []; booked: [] }>();

type Errors = ReturnType<typeof guestErrors>;
const errors = ref<Errors>({});
const pending = ref(false);

const change = (key: keyof Guest, value: string) => {
    emit("change", { ...props.guest, [key]: value });
    const { [key]: _cleared, ...rest } = errors.value;
    errors.value = rest;
};

async function submit(event: SubmitEvent) {
    event.preventDefault();
    if (pending.value) return;
    const form = event.currentTarget as HTMLFormElement;
    const found = guestErrors(props.guest);
    errors.value = found;
    const first = FIELDS.find((key) => found[key]);
    if (first) {
        form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
        return;
    }
    pending.value = true;
    await bookMeeting(props.slot, props.guest);
    pending.value = false;
    emit("booked");
}
</script>

<template>
    <Form novalidate aria-label="Your details" @submit="submit">
        <Text.Heading
            as="h2"
            data-stage-heading="details"
            :tabindex="-1"
            class="outline-none"
        >Your details</Text.Heading>
        <Field.Root :invalid="Boolean(errors.name)">
            <Field.Label>Name</Field.Label>
            <Field.Row>
                <Field.Body>
                    <Input
                        name="name"
                        autocomplete="name"
                        :value="props.guest.name"
                        @update:value="(value: string) => change('name', value)"
                    />
                </Field.Body>
            </Field.Row>
            <Field.Error v-if="errors.name" match>{{ errors.name }}</Field.Error>
        </Field.Root>
        <Field.Root :invalid="Boolean(errors.email)">
            <Field.Label>Email</Field.Label>
            <Field.Row>
                <Field.Body>
                    <Input
                        name="email"
                        type="email"
                        autocomplete="email"
                        :value="props.guest.email"
                        @update:value="(value: string) => change('email', value)"
                    />
                </Field.Body>
            </Field.Row>
            <Field.Error v-if="errors.email" match>{{ errors.email }}</Field.Error>
        </Field.Root>
        <Field.Root :invalid="Boolean(errors.notes)">
            <Field.Label>What would you like to talk about?</Field.Label>
            <Field.Row>
                <Field.Body>
                    <Textarea
                        name="notes"
                        :rows="3"
                        :value="props.guest.notes"
                        @update:value="(value: string) => change('notes', value)"
                    />
                </Field.Body>
            </Field.Row>
            <Field.Error v-if="errors.notes" match>{{ errors.notes }}</Field.Error>
            <Field.Description v-else>Optional.</Field.Description>
        </Field.Root>
        <div class="flex flex-wrap justify-between gap-2">
            <Clickable.Button variant="outline" :disabled="pending" @click="emit('back')">Back</Clickable.Button>
            <Clickable.Button type="submit" class="palette-neutral" :disabled="pending">
                <Spinner v-if="pending" aria-hidden />{{ pending ? "Booking…" : "Confirm booking" }}
            </Clickable.Button>
        </div>
    </Form>
</template>
