"use client";

import type {
    QueryBuilderModel,
    QueryDocument,
} from "@fragiola/query-builder-react";
import { dragAndDrop } from "@fragiola/query-builder-react/drag-and-drop";
import { type Ref, type RefObject, useId } from "react";
import { Input } from "#/atoms/fields";
import { Text } from "#/atoms/text";
import { FIELDS } from "#/blocks/data-03/data";
import { Card } from "#/ui/card";
import { Field } from "#/ui/field";
import { QueryBuilder } from "#/ui/query-builder";

// The features are fixed for the builder's life: declared once.
const FEATURES = [dragAndDrop()];

// The segment being edited: its name, then its query on the Query Builder —
// nested groups joined by AND or OR, NOT, a rule per condition over the
// customers' fields, every node dragged by its grip (or Space on it, the
// arrows, Enter) to reorder. A rule without a value is marked invalid by
// the model and shown red; the message under the builder says why once
// "Save segment" found one. Every edit hands the document to
// `onQueryChange`.
export function SegmentEditor({
    ref,
    model,
    name,
    nameError,
    rulesError,
    nameInput,
    onNameChange,
    onQueryChange,
}: {
    ref?: Ref<HTMLDivElement>;
    model: QueryBuilderModel;
    name: string;
    nameError: string;
    rulesError: string;
    nameInput: RefObject<HTMLInputElement | null>;
    onNameChange: (name: string) => void;
    onQueryChange: (document: QueryDocument) => void;
}) {
    const titleId = useId();
    return (
        <Card.Root role="region" aria-labelledby={titleId} className="min-w-0">
            <Card.Header className="px-4 @lg:px-6">
                <Card.Title id={titleId} as="h2">
                    Segment
                </Card.Title>
                <Card.Description>
                    The customers who meet these conditions.
                </Card.Description>
            </Card.Header>
            <Card.Content className="px-4 @lg:px-6 flex flex-col gap-4">
                <Field.Root
                    invalid={Boolean(nameError)}
                    className="@xl:max-w-sm"
                >
                    <Field.Label>Name</Field.Label>
                    <Field.Row>
                        <Field.Body>
                            <Input
                                ref={nameInput}
                                name="segment-name"
                                autoComplete="off"
                                placeholder="High-value customers"
                                value={name}
                                onChange={(event) =>
                                    onNameChange(event.target.value)
                                }
                            />
                        </Field.Body>
                    </Field.Row>
                    {nameError && <Field.Error match>{nameError}</Field.Error>}
                </Field.Root>
                <div ref={ref} className="min-w-0">
                    <QueryBuilder.Template.Simple
                        model={model}
                        fields={FIELDS}
                        features={FEATURES}
                        aria-label="Conditions"
                        onQueryChange={onQueryChange}
                    />
                </div>
                {rulesError && (
                    <p role="alert">
                        <Text.Error>{rulesError}</Text.Error>
                    </p>
                )}
            </Card.Content>
        </Card.Root>
    );
}
