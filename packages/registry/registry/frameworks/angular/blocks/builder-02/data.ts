import type { Layout } from "@fragiola/grid-layout-angular";

// The block's fixtures: the kinds of field the palette offers, the form a
// new visitor starts with, the schema the JSON dialog shows, and the
// stand-in for the request a submitted form makes. No network and no
// persistence: where the schema is saved is the app's call (the docs page
// has a snippet).

export type FieldKind =
    | "shortText"
    | "email"
    | "longText"
    | "dropdown"
    | "radios"
    | "checkbox"
    | "switch"
    | "date";

export const FIELD_KINDS: Record<
    FieldKind,
    { title: string; label: string; options: boolean; placeholder: boolean }
> = {
    shortText: {
        title: "Short text",
        label: "Your answer",
        options: false,
        placeholder: true,
    },
    email: {
        title: "Email",
        label: "Email address",
        options: false,
        placeholder: true,
    },
    longText: {
        title: "Long text",
        label: "Tell us more",
        options: false,
        placeholder: true,
    },
    dropdown: {
        title: "Dropdown",
        label: "Pick one",
        options: true,
        placeholder: false,
    },
    radios: {
        title: "Radio buttons",
        label: "Choose one",
        options: true,
        placeholder: false,
    },
    checkbox: {
        title: "Checkbox",
        label: "I agree",
        options: false,
        placeholder: false,
    },
    switch: {
        title: "Switch",
        label: "Keep me posted",
        options: false,
        placeholder: false,
    },
    date: {
        title: "Date",
        label: "Pick a date",
        options: false,
        placeholder: false,
    },
};

export const KIND_ORDER = Object.keys(FIELD_KINDS) as FieldKind[];

export type FormField = {
    id: string;
    kind: FieldKind;
    label: string;
    required: boolean;
    placeholder: string;
    options: string[];
};

/** A field's rows on the canvas: every field is one card, the same size. */
export const FIELD_ROWS = 2;

export const FORM_TITLE = "Event registration";

const START: FormField[] = [
    {
        id: "field-1",
        kind: "shortText",
        label: "Full name",
        required: true,
        placeholder: "Ada Lovelace",
        options: [],
    },
    {
        id: "field-2",
        kind: "email",
        label: "Work email",
        required: true,
        placeholder: "ada@example.com",
        options: [],
    },
    {
        id: "field-3",
        kind: "dropdown",
        label: "Ticket",
        required: true,
        placeholder: "",
        options: ["Standard", "Student", "Speaker"],
    },
    {
        id: "field-4",
        kind: "date",
        label: "Arrival",
        required: false,
        placeholder: "",
        options: [],
    },
    {
        id: "field-5",
        kind: "checkbox",
        label: "I accept the code of conduct",
        required: true,
        placeholder: "",
        options: [],
    },
];

export const START_FIELDS: Record<string, FormField> = Object.fromEntries(
    START.map((field) => [field.id, field]),
);

/** The canvas's one column, top to bottom in the form's order. */
export const START_LAYOUT: Layout = START.map((field, index) => ({
    id: field.id,
    x: 0,
    y: index * FIELD_ROWS,
    w: 1,
    h: FIELD_ROWS,
}));

/** A new field of a kind, with the kind's defaults. */
export function newField(id: string, kind: FieldKind): FormField {
    const options = FIELD_KINDS[kind].options
        ? ["Option one", "Option two"]
        : [];
    return {
        id,
        kind,
        label: FIELD_KINDS[kind].label,
        required: false,
        placeholder: "",
        options,
    };
}

/** A field's name in the schema: its label, lowercase, words joined. */
export function nameOf(label: string, id: string): string {
    const name = label
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "_")
        .replace(/^_|_$/g, "");
    return name || id.replace("-", "_");
}

/** The form as a schema: what the app stores and renders from. */
export function schemaOf(fields: FormField[]) {
    return {
        title: FORM_TITLE,
        fields: fields.map((field) => ({
            name: nameOf(field.label, field.id),
            type: field.kind,
            label: field.label,
            required: field.required,
            ...(FIELD_KINDS[field.kind].placeholder && field.placeholder
                ? { placeholder: field.placeholder }
                : {}),
            ...(FIELD_KINDS[field.kind].options
                ? { options: field.options }
                : {}),
        })),
    };
}

/** Stands in for the app's request: resolves after a short delay. */
export function submitForm(_values: Record<string, unknown>): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, 500));
}
