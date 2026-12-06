"use client";

import { SendIcon } from "lucide-react";
import { type FormEvent, useState } from "react";
import { Clickable } from "#/atoms/clickable";
import { Textarea } from "#/atoms/fields";
import { Field } from "#/ui/field";
import { Form } from "#/ui/form";
import { Spinner } from "#/ui/spinner";

// The reply under a message: a text area and Send (Ctrl or ⌘+Enter sends
// too). An empty reply says so under the field; a sent one clears it and
// lands in the thread above. `onSend` waits on the app's request.
export function ReplyComposer({
    to,
    onSend,
}: {
    to: string;
    onSend: (body: string) => Promise<void>;
}) {
    const [body, setBody] = useState("");
    const [error, setError] = useState<string>();
    const [pending, setPending] = useState(false);

    async function send(form: HTMLFormElement) {
        if (pending) return;
        const text = body.trim();
        if (!text) {
            setError("Write a reply first.");
            form.querySelector("textarea")?.focus();
            return;
        }
        setPending(true);
        try {
            await onSend(text);
            // What was typed meanwhile stays; the sent text goes.
            setBody((current) => (current.trim() === text ? "" : current));
        } finally {
            setPending(false);
            // Send was disabled while sending: the focus goes back to the text.
            form.querySelector("textarea")?.focus();
        }
    }

    return (
        <Form
            noValidate
            aria-label="Reply"
            onSubmit={(event: FormEvent<HTMLFormElement>) => {
                event.preventDefault();
                send(event.currentTarget);
            }}
        >
            <Field.Root invalid={Boolean(error)}>
                <Field.Label>Reply to {to}</Field.Label>
                <Field.Row>
                    <Field.Body>
                        <Textarea
                            name="reply"
                            rows={3}
                            value={body}
                            placeholder="Write your reply…"
                            onChange={(event) => {
                                setBody(event.target.value);
                                setError(undefined);
                            }}
                            onKeyDown={(event) => {
                                if (
                                    event.key === "Enter" &&
                                    (event.metaKey || event.ctrlKey)
                                ) {
                                    event.preventDefault();
                                    // the base types the control as an input
                                    const form =
                                        event.currentTarget.closest("form");
                                    if (form) send(form);
                                }
                            }}
                        />
                    </Field.Body>
                </Field.Row>
                {error && <Field.Error match>{error}</Field.Error>}
            </Field.Root>
            <Clickable.Button
                type="submit"
                className="palette-neutral self-end"
                disabled={pending}
            >
                {pending ? (
                    <Spinner aria-hidden />
                ) : (
                    <SendIcon className="rtl:-scale-x-100" />
                )}
                {pending ? "Sending…" : "Send"}
            </Clickable.Button>
        </Form>
    );
}
