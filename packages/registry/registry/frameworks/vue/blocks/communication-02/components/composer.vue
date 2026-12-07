<script setup lang="ts">
import { PaperclipIcon, SendIcon } from "@lucide/vue";
import { type ComponentPublicInstance, computed, ref, useTemplateRef } from "vue";
import { Clickable } from "#/atoms/clickable";
import { Textarea } from "#/atoms/fields";
import type { Attachment } from "#/blocks/communication-02/data";
import { Field } from "#/ui/field";
import { Form } from "#/ui/form";
import { TagGroup } from "#/ui/tag-group";
import { Tooltip } from "#/ui/tooltip";

// The message being written: a text area (Enter sends, Shift+Enter starts
// a new line), the files attached to it as chips (Delete, Backspace or a
// chip's button removes one) and the attach and send buttons. A message
// needs text or a file; sending clears both and keeps the focus in the
// text area. Remount it (a new `key`) for another conversation's draft.
const props = defineProps<{ to: string }>();
const emit = defineEmits<{ send: [text: string, attachments: Attachment[]] }>();

const text = ref("");
const attachments = ref<Attachment[]>([]);
const picker = useTemplateRef<HTMLInputElement>("picker");
const textarea = useTemplateRef<ComponentPublicInstance>("textarea");
const empty = computed(() => !text.value.trim() && attachments.value.length === 0);

function send(event?: Event) {
    event?.preventDefault();
    if (empty.value) return;
    emit("send", text.value.trim(), attachments.value);
    text.value = "";
    attachments.value = [];
    (textarea.value?.$el as HTMLElement | undefined)?.focus();
}

function attach(event: Event) {
    const input = event.target as HTMLInputElement;
    const files = [...(input.files ?? [])];
    attachments.value = [
        ...attachments.value,
        ...files.map((file, index) => ({
            id: `${Date.now()}-${index}`,
            name: file.name,
            size: file.size,
        })),
    ];
    input.value = "";
}

function onKeydown(event: KeyboardEvent) {
    if (event.key === "Enter" && !event.shiftKey && !event.isComposing) {
        event.preventDefault();
        send();
    }
}
</script>

<template>
    <Form novalidate :aria-label="`Message ${props.to}`" class="gap-2" @submit="send">
        <TagGroup.Template.Simple
            v-if="attachments.length > 0"
            aria-label="Attachments"
            :tags="attachments.map((file) => ({ value: file.id, label: file.name }))"
            @remove="(id: string) => (attachments = attachments.filter((file) => file.id !== id))"
        />
        <Tooltip.Provider>
            <div class="flex items-end gap-2">
                <input ref="picker" type="file" multiple hidden @change="attach" />
                <Tooltip.Root>
                    <Tooltip.Trigger
                        :as="Clickable.Button"
                        type="button"
                        variant="outline"
                        shape="square"
                        aria-label="Attach files"
                        @click="picker?.click()"
                    >
                        <PaperclipIcon />
                    </Tooltip.Trigger>
                    <Tooltip.Content>Attach files</Tooltip.Content>
                </Tooltip.Root>
                <Field.Root class="flex-1">
                    <Field.Label class="sr-only">Message {{ props.to }}</Field.Label>
                    <Field.Row>
                        <Field.Body>
                            <Textarea
                                ref="textarea"
                                v-model:value="text"
                                name="message"
                                :rows="1"
                                placeholder="Write a message…"
                                class="max-h-32 resize-none"
                                @keydown="onKeydown"
                            />
                        </Field.Body>
                    </Field.Row>
                </Field.Root>
                <Tooltip.Root>
                    <Tooltip.Trigger
                        :as="Clickable.Button"
                        type="submit"
                        shape="square"
                        aria-label="Send"
                        class="palette-neutral"
                        :disabled="empty"
                    >
                        <SendIcon class="rtl:-scale-x-100" />
                    </Tooltip.Trigger>
                    <Tooltip.Content>Send</Tooltip.Content>
                </Tooltip.Root>
            </div>
        </Tooltip.Provider>
    </Form>
</template>
