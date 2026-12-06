"use client";

import { CircleCheckIcon } from "lucide-react";
import { type FormEvent, useId, useRef, useState } from "react";
import { Clickable } from "#/atoms/clickable";
import { Input, Textarea } from "#/atoms/fields";
import { Text } from "#/atoms/text";
import {
    FORM_TITLE,
    type FormField,
    nameOf,
    submitForm,
} from "#/blocks/builder-02/data";
import { Checkbox } from "#/ui/checkbox";
import { DatePicker } from "#/ui/date-picker";
import { Field } from "#/ui/field";
import { Form } from "#/ui/form";
import { Radio, RadioGroup } from "#/ui/radio";
import { Select } from "#/ui/select";
import { Spinner } from "#/ui/spinner";
import { Switch } from "#/ui/switch";
import { Toast, type ToastData } from "#/ui/toast";

type PlainDate = { year: number; month: number; day: number };
type Value = string | boolean | PlainDate | null;

// The form as a respondent sees it, rendered from the fields: each kind is
// its registry control, with its label, placeholder and options. Submit
// checks every required field, says what is missing under it and moves the
// focus to the first; a complete form waits on `submitForm` and ends in a
// toast. Remount it (a new `key`) to clear it.
export function FormPreview({ fields }: { fields: FormField[] }) {
    const toasts = Toast.useToastManager<ToastData>();
    const formRef = useRef<HTMLFormElement>(null);
    const baseId = useId();
    const [values, setValues] = useState<Record<string, Value>>({});
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [pending, setPending] = useState(false);

    const set = (id: string, value: Value) => {
        setValues((all) => ({ ...all, [id]: value }));
        setErrors(({ [id]: _cleared, ...rest }) => rest);
    };
    const filled = (field: FormField) => {
        const value = values[field.id];
        if (typeof value === "string") return value.trim() !== "";
        return Boolean(value);
    };

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (pending) return;
        const found: Record<string, string> = {};
        for (const field of fields) {
            if (field.required && !filled(field))
                found[field.id] =
                    field.kind === "checkbox" || field.kind === "switch"
                        ? `${field.label || "This field"} is required.`
                        : `Fill in ${field.label || "this field"}.`;
        }
        setErrors(found);
        const first = fields.find((field) => found[field.id]);
        if (first) {
            formRef.current
                ?.querySelector<HTMLElement>(
                    `[data-field="${first.id}"] :is(input:not([type=hidden]), textarea, button, [role=radio], [role=checkbox], [role=switch])`,
                )
                ?.focus();
            return;
        }
        setPending(true);
        await submitForm(
            Object.fromEntries(
                fields.map((field) => [
                    nameOf(field.label, field.id),
                    values[field.id] ?? null,
                ]),
            ),
        );
        setPending(false);
        toasts.add({
            title: "Response sent",
            description: `${FORM_TITLE}: ${fields.length} field${fields.length === 1 ? "" : "s"} submitted.`,
            data: { icon: <CircleCheckIcon />, palette: "palette-green" },
        });
    }

    return (
        <Form
            ref={formRef}
            noValidate
            aria-labelledby={`${baseId}-title`}
            onSubmit={submit}
            className="mx-auto w-full max-w-md"
        >
            <Text.Heading id={`${baseId}-title`} as="h2">
                {FORM_TITLE}
            </Text.Heading>
            {fields.length === 0 && (
                <p className="text-sm text-palette-accent/85">
                    Add fields on the Build tab to see them here.
                </p>
            )}
            {fields.map((field) => (
                <div key={field.id} data-field={field.id}>
                    <PreviewField
                        field={field}
                        id={`${baseId}-${field.id}`}
                        value={values[field.id] ?? null}
                        error={errors[field.id]}
                        onValue={(value) => set(field.id, value)}
                    />
                </div>
            ))}
            <Clickable.Button
                type="submit"
                className="palette-neutral self-start"
                disabled={pending || fields.length === 0}
            >
                {pending && <Spinner aria-hidden />}
                {pending ? "Sending…" : "Submit"}
            </Clickable.Button>
        </Form>
    );
}

function PreviewField({
    field,
    id,
    value,
    error,
    onValue,
}: {
    field: FormField;
    id: string;
    value: Value;
    error: string | undefined;
    onValue: (value: Value) => void;
}) {
    const label = field.label || "Untitled field";
    const shown = `${label}${field.required ? " *" : ""}`;
    const text = typeof value === "string" ? value : "";
    // An option is its value: blank lines and repeats are left out.
    const required = field.required || undefined;
    const options = [
        ...new Set(field.options.map((option) => option.trim())),
    ].filter(Boolean);

    if (field.kind === "checkbox" || field.kind === "switch") {
        return (
            <div className="flex flex-col gap-1.5">
                <Field.ChoiceRoot invalid={Boolean(error)}>
                    {field.kind === "checkbox" ? (
                        <Checkbox.Root
                            aria-required={required}
                            id={id}
                            checked={value === true}
                            onCheckedChange={(checked) => onValue(checked)}
                            aria-describedby={error ? `${id}-error` : undefined}
                        >
                            <Checkbox.Indicator />
                        </Checkbox.Root>
                    ) : (
                        <Switch.Root
                            aria-required={required}
                            id={id}
                            checked={value === true}
                            onCheckedChange={(checked) => onValue(checked)}
                            aria-describedby={error ? `${id}-error` : undefined}
                        >
                            <Switch.Thumb />
                        </Switch.Root>
                    )}
                    <Field.Label htmlFor={id}>{shown}</Field.Label>
                </Field.ChoiceRoot>
                {error && <Text.Error id={`${id}-error`}>{error}</Text.Error>}
            </div>
        );
    }

    if (field.kind === "radios") {
        return (
            <Field.Root invalid={Boolean(error)}>
                <Field.Label id={`${id}-label`}>{shown}</Field.Label>
                <RadioGroup
                    aria-required={required}
                    aria-labelledby={`${id}-label`}
                    value={text || null}
                    onValueChange={(next) => onValue(String(next))}
                >
                    {options.map((option, index) => (
                        <Field.ChoiceRoot key={option}>
                            <Radio.Root value={option} id={`${id}-${index}`}>
                                <Radio.Indicator />
                            </Radio.Root>
                            <Field.Label htmlFor={`${id}-${index}`}>
                                {option}
                            </Field.Label>
                        </Field.ChoiceRoot>
                    ))}
                </RadioGroup>
                {error && <Field.Error match>{error}</Field.Error>}
            </Field.Root>
        );
    }

    if (field.kind === "dropdown") {
        return (
            <Field.Root invalid={Boolean(error)}>
                <Field.Label>{shown}</Field.Label>
                <Select.Root
                    value={text || null}
                    onValueChange={(next) => onValue(next ? String(next) : "")}
                >
                    <Select.Trigger aria-required={required}>
                        <Select.Value placeholder="Select an option" />
                    </Select.Trigger>
                    <Select.Content>
                        {options.map((option) => (
                            <Select.Item key={option} value={option}>
                                {option}
                            </Select.Item>
                        ))}
                    </Select.Content>
                </Select.Root>
                {error && <Field.Error match>{error}</Field.Error>}
            </Field.Root>
        );
    }

    if (field.kind === "date") {
        return (
            <Field.Root invalid={Boolean(error)}>
                <Field.Label id={`${id}-label`}>{shown}</Field.Label>
                <DatePicker.Template.Simple
                    id={id}
                    aria-labelledby={`${id}-label ${id}`}
                    value={value && typeof value === "object" ? value : null}
                    onValueChange={(next) => onValue(next)}
                />
                {error && <Field.Error match>{error}</Field.Error>}
            </Field.Root>
        );
    }

    return (
        <Field.Root invalid={Boolean(error)}>
            <Field.Label>{shown}</Field.Label>
            <Field.Row>
                <Field.Body>
                    {field.kind === "longText" ? (
                        <Textarea
                            aria-required={required}
                            rows={3}
                            value={text}
                            placeholder={field.placeholder || undefined}
                            onChange={(event) => onValue(event.target.value)}
                        />
                    ) : (
                        <Input
                            aria-required={required}
                            type={field.kind === "email" ? "email" : "text"}
                            value={text}
                            placeholder={field.placeholder || undefined}
                            onChange={(event) => onValue(event.target.value)}
                        />
                    )}
                </Field.Body>
            </Field.Row>
            {error && <Field.Error match>{error}</Field.Error>}
        </Field.Root>
    );
}
