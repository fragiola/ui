<script setup lang="ts">
import { CircleCheckIcon, CreditCardIcon } from "@lucide/vue";
import { ref } from "vue";
import { Clickable } from "#/atoms/clickable";
import { Input } from "#/atoms/fields";
import { CARD, type CardDraft, cardErrors, savePaymentMethod } from "#/blocks/settings-02/data";
import { Card } from "#/ui/card";
import { Dialog } from "#/ui/dialog";
import { Field } from "#/ui/field";
import { Form } from "#/ui/form";
import { Spinner } from "#/ui/spinner";
import { Toast, type ToastData } from "#/ui/toast";

const EMPTY: CardDraft = { holder: "", number: "", expiry: "", cvc: "" };

const FIELDS = [
    {
        key: "holder",
        label: "Name on card",
        autoComplete: "cc-name",
        inputMode: undefined,
        placeholder: undefined,
    },
    {
        key: "number",
        label: "Card number",
        autoComplete: "cc-number",
        inputMode: "numeric",
        placeholder: "1234 5678 9012 3456",
    },
    {
        key: "expiry",
        label: "Expiry",
        autoComplete: "cc-exp",
        inputMode: "numeric",
        placeholder: "MM/YY",
    },
    {
        key: "cvc",
        label: "CVC",
        autoComplete: "cc-csc",
        inputMode: "numeric",
        placeholder: undefined,
    },
] as const;

// The card on file, and Edit: a dialog with the card's fields, checked on
// save (what is wrong under each field, the focus on the first). A valid
// card waits on `savePaymentMethod`, replaces the one shown, closes the
// dialog and ends in a toast.
const toasts = Toast.useToastManager<ToastData>();
const card = ref(CARD);
const open = ref(false);
const draft = ref<CardDraft>(EMPTY);
const errors = ref<ReturnType<typeof cardErrors>>({});
const pending = ref(false);

function openChange(next: boolean) {
    open.value = next;
    if (next) {
        draft.value = { ...EMPTY, holder: card.value.holder };
        errors.value = {};
    }
}

function change(key: keyof CardDraft, value: string) {
    draft.value = { ...draft.value, [key]: value };
    const { [key]: _cleared, ...rest } = errors.value;
    errors.value = rest;
}

async function save(event: Event) {
    event.preventDefault();
    if (pending.value) return;
    const form = event.currentTarget as HTMLFormElement;
    const found = cardErrors(draft.value);
    errors.value = found;
    const first = FIELDS.find(({ key }) => found[key]);
    if (first) {
        form.querySelector<HTMLElement>(`[name="${first.key}"]`)?.focus();
        return;
    }
    pending.value = true;
    await savePaymentMethod(draft.value);
    pending.value = false;
    const saved = draft.value;
    card.value = {
        holder: saved.holder.trim(),
        brand: saved.number.trim().startsWith("5") ? "Mastercard" : "Visa",
        last4: saved.number.replace(/\s/g, "").slice(-4),
        expiry: saved.expiry.trim(),
    };
    open.value = false;
    toasts.add({
        title: "Payment method updated",
        description: "The next invoice is charged to the new card.",
        data: { icon: CircleCheckIcon, palette: "palette-green" },
    });
}
</script>

<template>
    <Card.Root>
        <Card.Header>
            <Card.Title as="h2">Payment method</Card.Title>
            <Card.Description>Charged on the 1st.</Card.Description>
        </Card.Header>
        <Card.Content>
            <div class="flex items-center gap-3">
                <CreditCardIcon aria-hidden="true" class="size-icon-lg shrink-0" />
                <div class="flex min-w-0 flex-col">
                    <span class="font-medium">{{ card.brand }} ending in {{ card.last4 }}</span>
                    <span class="text-xs text-palette-accent/85">{{ card.holder }} · Expires {{ card.expiry }}</span>
                </div>
            </div>
        </Card.Content>
        <Card.Footer class="justify-end">
            <Dialog.Root :open="open" @update:open="openChange">
                <Dialog.Trigger :as="Clickable.Button" variant="outline">Edit</Dialog.Trigger>
                <Dialog.Portal>
                    <Dialog.Backdrop />
                    <Dialog.Content>
                        <Form novalidate class="contents" @submit="save">
                            <Dialog.Header>
                                <Dialog.Title>Edit payment method</Dialog.Title>
                                <Dialog.Description
                                    >The card replaces {{ card.brand }} ending in {{ card.last4 }}.</Dialog.Description
                                >
                            </Dialog.Header>
                            <Dialog.Body class="grid grid-cols-2 gap-4">
                                <Field.Root
                                    v-for="field in FIELDS"
                                    :key="field.key"
                                    :invalid="Boolean(errors[field.key])"
                                    :class="field.key === 'holder' || field.key === 'number' ? 'col-span-2' : undefined"
                                >
                                    <Field.Label>{{ field.label }}</Field.Label>
                                    <Field.Row>
                                        <Field.Body>
                                            <Input
                                                :name="field.key"
                                                :autocomplete="field.autoComplete"
                                                :inputmode="field.inputMode"
                                                :placeholder="field.placeholder"
                                                :value="draft[field.key]"
                                                @update:value="(value: string) => change(field.key, value)"
                                            />
                                        </Field.Body>
                                    </Field.Row>
                                    <Field.Error v-if="errors[field.key]" match>{{ errors[field.key] }}</Field.Error>
                                </Field.Root>
                            </Dialog.Body>
                            <Dialog.Footer>
                                <Dialog.Close variant="outline" size="md">Cancel</Dialog.Close>
                                <Clickable.Button type="submit" class="palette-neutral" :disabled="pending">
                                    <Spinner v-if="pending" aria-hidden />{{ pending ? "Saving…" : "Save card" }}
                                </Clickable.Button>
                            </Dialog.Footer>
                        </Form>
                    </Dialog.Content>
                </Dialog.Portal>
            </Dialog.Root>
        </Card.Footer>
    </Card.Root>
</template>
