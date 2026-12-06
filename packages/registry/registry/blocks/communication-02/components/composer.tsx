"use client";

import { PaperclipIcon, SendIcon } from "lucide-react";
import { type FormEvent, useRef, useState } from "react";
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
export function Composer({
    to,
    onSend,
}: {
    to: string;
    onSend: (text: string, attachments: Attachment[]) => void;
}) {
    const [text, setText] = useState("");
    const [attachments, setAttachments] = useState<Attachment[]>([]);
    const picker = useRef<HTMLInputElement>(null);
    const textarea = useRef<HTMLTextAreaElement>(null);
    const empty = !text.trim() && attachments.length === 0;

    function send(event?: FormEvent<HTMLFormElement>) {
        event?.preventDefault();
        if (empty) return;
        onSend(text.trim(), attachments);
        setText("");
        setAttachments([]);
        textarea.current?.focus();
    }

    return (
        <Form
            noValidate
            aria-label={`Message ${to}`}
            className="gap-2"
            onSubmit={send}
        >
            {attachments.length > 0 && (
                <TagGroup.Template.Simple
                    aria-label="Attachments"
                    tags={attachments.map((file) => ({
                        value: file.id,
                        label: file.name,
                    }))}
                    onRemove={(id) =>
                        setAttachments((all) =>
                            all.filter((file) => file.id !== id),
                        )
                    }
                />
            )}
            <Tooltip.Provider>
                <div className="flex items-end gap-2">
                    <input
                        ref={picker}
                        type="file"
                        multiple
                        hidden
                        onChange={(event) => {
                            const files = [...(event.target.files ?? [])];
                            setAttachments((all) => [
                                ...all,
                                ...files.map((file, index) => ({
                                    id: `${Date.now()}-${index}`,
                                    name: file.name,
                                    size: file.size,
                                })),
                            ]);
                            event.target.value = "";
                        }}
                    />
                    <Tooltip.Root>
                        <Tooltip.Trigger
                            render={
                                <Clickable.Button
                                    type="button"
                                    variant="outline"
                                    shape="square"
                                    aria-label="Attach files"
                                    onClick={() => picker.current?.click()}
                                />
                            }
                        >
                            <PaperclipIcon />
                        </Tooltip.Trigger>
                        <Tooltip.Content>Attach files</Tooltip.Content>
                    </Tooltip.Root>
                    <Field.Root className="flex-1">
                        <Field.Label className="sr-only">
                            Message {to}
                        </Field.Label>
                        <Field.Row>
                            <Field.Body>
                                <Textarea
                                    ref={textarea}
                                    name="message"
                                    rows={1}
                                    value={text}
                                    placeholder="Write a message…"
                                    className="max-h-32 resize-none"
                                    onChange={(event) =>
                                        setText(event.target.value)
                                    }
                                    onKeyDown={(event) => {
                                        if (
                                            event.key === "Enter" &&
                                            !event.shiftKey &&
                                            !event.nativeEvent.isComposing
                                        ) {
                                            event.preventDefault();
                                            send();
                                        }
                                    }}
                                />
                            </Field.Body>
                        </Field.Row>
                    </Field.Root>
                    <Tooltip.Root>
                        <Tooltip.Trigger
                            render={
                                <Clickable.Button
                                    type="submit"
                                    shape="square"
                                    aria-label="Send"
                                    className="palette-neutral"
                                    disabled={empty}
                                />
                            }
                        >
                            <SendIcon className="rtl:-scale-x-100" />
                        </Tooltip.Trigger>
                        <Tooltip.Content>Send</Tooltip.Content>
                    </Tooltip.Root>
                </div>
            </Tooltip.Provider>
        </Form>
    );
}
