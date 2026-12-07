import type {
    FieldOption,
    FieldOptionGroup,
} from "@fragiola/query-builder-angular";

// The words the controls show. The package writes no text: a field's label
// is the app's, a `label` key beside its config (`{ name: "age", label:
// "Age" }`), and the operators', combinators' and value sources' names are
// the package's. These are the controls' English defaults — content, each
// replaced with a control's `labels` prop.

/**
 * The fields as the controls read them: the app's field configs, each with
 * an optional `label` (the name unless given).
 */
export type FieldLabels = readonly {
    readonly name: string;
    readonly label?: unknown;
}[];

/** Words for names: an operator's, a combinator's, a value source's. */
export type Labels = Readonly<Record<string, string>>;

/** The built-in operators, in words. */
export const OPERATOR_LABELS: Labels = {
    "=": "is",
    "!=": "is not",
    "<": "less than",
    "<=": "at most",
    ">": "greater than",
    ">=": "at least",
    contains: "contains",
    notContains: "does not contain",
    startsWith: "starts with",
    notStartsWith: "does not start with",
    endsWith: "ends with",
    notEndsWith: "does not end with",
    in: "is one of",
    notIn: "is none of",
    between: "is between",
    notBetween: "is not between",
    null: "is empty",
    notNull: "is not empty",
};

/** Where a value comes from, in words. */
export const VALUE_SOURCE_LABELS: Labels = {
    value: "Value",
    field: "Field",
};

/** A field's label among `fields`, else its name. */
export function fieldLabel(
    fields: FieldLabels | undefined,
    name: string,
): string {
    const label = fields?.find((field) => field.name === name)?.label;
    return typeof label === "string" ? label : name;
}

/** A name in words (`labels`, then the defaults), else the name itself. */
export function wordFor(
    name: string,
    labels: Labels | undefined,
    defaults: Labels,
): string {
    return labels?.[name] ?? defaults[name] ?? name;
}

/** A value's options, their groups flattened (a group's heading is dropped). */
export function flatOptions(
    options: readonly (FieldOption | FieldOptionGroup)[],
): FieldOption[] {
    return options.flatMap((option) =>
        Array.isArray(option.options)
            ? [...(option as FieldOptionGroup).options]
            : [option as FieldOption],
    );
}

/** An option's label (its `label`), else its value. */
export function optionLabel(option: FieldOption): string {
    return typeof option["label"] === "string"
        ? option["label"]
        : String(option.value);
}
