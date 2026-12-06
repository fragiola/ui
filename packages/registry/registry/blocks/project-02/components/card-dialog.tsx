"use client";

import { type FormEvent, useId, useState } from "react";
import { Clickable } from "#/atoms/clickable";
import { Input, Textarea } from "#/atoms/fields";
import type { Card, PlainDate } from "#/blocks/project-02/data";
import { DatePicker } from "#/ui/date-picker";
import { Dialog } from "#/ui/dialog";
import { Field } from "#/ui/field";
import { Form } from "#/ui/form";
import { TagsInput } from "#/ui/tags-input";

type Draft = {
    title: string;
    description: string;
    labels: string[];
    due: PlainDate | null;
};

const draftOf = (card: Card | null): Draft => ({
    title: card?.title ?? "",
    description: card?.description ?? "",
    labels: [...(card?.labels ?? [])],
    due: card?.due ?? null,
});

// A card's dialog: its title (required), its description, its labels
// (typed, Enter or a comma adds one) and its due date. Opened from code: a
// card's title or its menu's Edit. Saving hands the card back to `onSave`,
// which closes it; the focus goes back to what opened it.
export function CardDialog({
    open,
    card,
    onOpenChange,
    onSave,
}: {
    open: boolean;
    card: Card | null;
    onOpenChange: (open: boolean) => void;
    onSave: (card: Card) => void;
}) {
    const id = useId();
    const [draft, setDraft] = useState<Draft>(() => draftOf(card));
    const [error, setError] = useState("");
    // A new card to edit starts a new draft, while rendering.
    const [shown, setShown] = useState({ card, open });
    if (shown.card !== card || shown.open !== open) {
        setShown({ card, open });
        if (open) {
            setDraft(draftOf(card));
            setError("");
        }
    }

    const change = (patch: Partial<Draft>) =>
        setDraft((current) => ({ ...current, ...patch }));

    function save(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!card) return;
        if (!draft.title.trim()) {
            setError("Give the card a title.");
            event.currentTarget
                .querySelector<HTMLInputElement>('[name="title"]')
                ?.focus();
            return;
        }
        onSave({
            ...card,
            title: draft.title.trim(),
            description: draft.description.trim(),
            labels: draft.labels,
            due: draft.due,
        });
    }

    return (
        <Dialog.Root open={open} onOpenChange={onOpenChange}>
            <Dialog.Portal>
                <Dialog.Backdrop />
                <Dialog.Content>
                    <Form noValidate className="contents" onSubmit={save}>
                        <Dialog.Header>
                            <Dialog.Title>Edit card</Dialog.Title>
                            <Dialog.Description>
                                Its title, what it is about, its labels and when
                                it is due.
                            </Dialog.Description>
                        </Dialog.Header>
                        <Dialog.Body className="flex flex-col gap-4">
                            <Field.Root invalid={Boolean(error)}>
                                <Field.Label>Title</Field.Label>
                                <Field.Row>
                                    <Field.Body>
                                        <Input
                                            name="title"
                                            autoComplete="off"
                                            value={draft.title}
                                            onChange={(event) => {
                                                change({
                                                    title: event.target.value,
                                                });
                                                setError("");
                                            }}
                                        />
                                    </Field.Body>
                                </Field.Row>
                                {error && (
                                    <Field.Error match>{error}</Field.Error>
                                )}
                            </Field.Root>
                            <Field.Root>
                                <Field.Label>Description</Field.Label>
                                <Field.Row>
                                    <Field.Body>
                                        <Textarea
                                            name="description"
                                            rows={3}
                                            placeholder="What is it about?"
                                            value={draft.description}
                                            onChange={(event) =>
                                                change({
                                                    description:
                                                        event.target.value,
                                                })
                                            }
                                        />
                                    </Field.Body>
                                </Field.Row>
                            </Field.Root>
                            <Field.Root>
                                <Field.Label htmlFor={`${id}-labels`}>
                                    Labels
                                </Field.Label>
                                <TagsInput.Template.Simple
                                    id={`${id}-labels`}
                                    value={draft.labels}
                                    onValueChange={(labels: string[]) =>
                                        change({ labels })
                                    }
                                    placeholder="Add a label…"
                                />
                                <Field.Description>
                                    Enter or a comma adds one: Bug, Feature,
                                    Design, Docs, Infra.
                                </Field.Description>
                            </Field.Root>
                            <Field.Root>
                                <Field.Label id={`${id}-due-label`}>
                                    Due date
                                </Field.Label>
                                <DatePicker.Template.Simple
                                    id={`${id}-due-trigger`}
                                    aria-labelledby={`${id}-due-label ${id}-due-trigger`}
                                    value={draft.due}
                                    onValueChange={(due) => change({ due })}
                                    placeholder="No due date"
                                />
                            </Field.Root>
                        </Dialog.Body>
                        <Dialog.Footer>
                            <Dialog.Close
                                render={<Clickable.Button variant="outline" />}
                            >
                                Cancel
                            </Dialog.Close>
                            <Clickable.Button
                                type="submit"
                                className="palette-neutral"
                            >
                                Save card
                            </Clickable.Button>
                        </Dialog.Footer>
                    </Form>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
}
