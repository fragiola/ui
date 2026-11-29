"use client";

import { MousePointerClickIcon, Trash2Icon } from "lucide-react";
import { useId } from "react";
import { Clickable } from "#/atoms/clickable";
import { Input, Textarea } from "#/atoms/fields";
import { FIELD_KINDS, type FormField } from "#/blocks/builder-02/data";
import { Empty } from "#/ui/empty";
import { Field } from "#/ui/field";
import { Switch } from "#/ui/switch";

// The selected field's properties: its label, a placeholder for the text
// kinds, whether it is required, and the options of a dropdown or a radio
// group (one per line). Each change is the field's at once: the canvas,
// the preview and the schema follow.
export function FieldProperties({
    field,
    onChange,
    onRemove,
}: {
    field: FormField | undefined;
    onChange: (field: FormField) => void;
    onRemove: (id: string) => void;
}) {
    const requiredId = useId();
    return (
        <aside
            aria-labelledby={`${requiredId}-title`}
            className="flex flex-col gap-4 p-4"
        >
            <h2 id={`${requiredId}-title`} className="text-sm font-medium">
                {field
                    ? `${FIELD_KINDS[field.kind].title} properties`
                    : "Properties"}
            </h2>
            {field ? (
                <>
                    <Field.Root>
                        <Field.Label>Label</Field.Label>
                        <Field.Row>
                            <Field.Body>
                                <Input
                                    value={field.label}
                                    onChange={(event) =>
                                        onChange({
                                            ...field,
                                            label: event.target.value,
                                        })
                                    }
                                />
                            </Field.Body>
                        </Field.Row>
                    </Field.Root>
                    {FIELD_KINDS[field.kind].placeholder && (
                        <Field.Root>
                            <Field.Label>Placeholder</Field.Label>
                            <Field.Row>
                                <Field.Body>
                                    <Input
                                        value={field.placeholder}
                                        onChange={(event) =>
                                            onChange({
                                                ...field,
                                                placeholder: event.target.value,
                                            })
                                        }
                                    />
                                </Field.Body>
                            </Field.Row>
                        </Field.Root>
                    )}
                    {FIELD_KINDS[field.kind].options && (
                        <Field.Root>
                            <Field.Label>Options</Field.Label>
                            <Field.Row>
                                <Field.Body>
                                    <Textarea
                                        rows={4}
                                        value={field.options.join("\n")}
                                        onChange={(event) =>
                                            onChange({
                                                ...field,
                                                options:
                                                    event.target.value.split(
                                                        "\n",
                                                    ),
                                            })
                                        }
                                    />
                                </Field.Body>
                            </Field.Row>
                            <Field.Description>One per line.</Field.Description>
                        </Field.Root>
                    )}
                    <Field.ChoiceRoot>
                        <Switch.Root
                            id={requiredId}
                            checked={field.required}
                            onCheckedChange={(required) =>
                                onChange({ ...field, required })
                            }
                        >
                            <Switch.Thumb />
                        </Switch.Root>
                        <Field.Label htmlFor={requiredId}>Required</Field.Label>
                    </Field.ChoiceRoot>
                    <Clickable.Button
                        variant="outline"
                        size="sm"
                        className="palette-danger self-start"
                        onClick={() => onRemove(field.id)}
                    >
                        <Trash2Icon aria-hidden="true" />
                        Remove field
                    </Clickable.Button>
                </>
            ) : (
                <Empty.Root>
                    <Empty.Header>
                        <Empty.Icon>
                            <MousePointerClickIcon aria-hidden="true" />
                        </Empty.Icon>
                        <Empty.Title>No field selected</Empty.Title>
                        <Empty.Description>
                            Press a field's edit button to change its label,
                            whether it is required and its options.
                        </Empty.Description>
                    </Empty.Header>
                </Empty.Root>
            )}
        </aside>
    );
}
