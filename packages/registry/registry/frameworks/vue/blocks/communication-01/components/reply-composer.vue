<script setup lang="ts">
import { SendIcon } from "@lucide/vue";
import { ref } from "vue";
import { Clickable } from "#/atoms/clickable";
import { Textarea } from "#/atoms/fields";
import { Field } from "#/ui/field";
import { Form } from "#/ui/form";
import { Spinner } from "#/ui/spinner";

// The reply under a message: a text area and Send (Ctrl or ⌘+Enter sends
// too). An empty reply says so under the field; a sent one clears it and
// lands in the thread above. `@send` waits on the app's request: it is a
// function prop (`onSend`, bound by `@send`), so the composer can await it.
const props = defineProps<{ to: string; onSend: (body: string) => Promise<void> }>();

const body = ref("");
const error = ref<string>();
const pending = ref(false);

async function send(form: HTMLFormElement) {
    if (pending.value) return;
    const text = body.value.trim();
    if (!text) {
        error.value = "Write a reply first.";
        form.querySelector("textarea")?.focus();
        return;
    }
    pending.value = true;
    try {
        await props.onSend(text);
        // What was typed meanwhile stays; the sent text goes.
        if (body.value.trim() === text) body.value = "";
    } finally {
        pending.value = false;
        // Send was disabled while sending: the focus goes back to the text.
        form.querySelector("textarea")?.focus();
    }
}

function submit(event: Event) {
    event.preventDefault();
    send(event.currentTarget as HTMLFormElement);
}

function input(value: string) {
    body.value = value;
    error.value = undefined;
}

function keydown(event: KeyboardEvent) {
    if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        const form = (event.currentTarget as HTMLElement).closest("form");
        if (form) send(form);
    }
}
</script>

<template>
    <Form novalidate aria-label="Reply" @submit="submit">
        <Field.Root :invalid="Boolean(error)">
            <Field.Label>Reply to {{ to }}</Field.Label>
            <Field.Row>
                <Field.Body>
                    <Textarea
                        name="reply"
                        :rows="3"
                        :value="body"
                        placeholder="Write your reply…"
                        @update:value="input"
                        @keydown="keydown"
                    />
                </Field.Body>
            </Field.Row>
            <Field.Error v-if="error" match>{{ error }}</Field.Error>
        </Field.Root>
        <Clickable.Button type="submit" class="palette-neutral self-end" :disabled="pending"
            ><Spinner v-if="pending" aria-hidden /><SendIcon v-else class="rtl:-scale-x-100" />{{
                pending ? "Sending…" : "Send"
            }}</Clickable.Button
        >
    </Form>
</template>
