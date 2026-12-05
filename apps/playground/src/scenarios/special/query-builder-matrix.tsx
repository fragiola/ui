import type {
    FieldConfig,
    QueryDocumentJson,
} from "@fragiola/query-builder-react";
import { dragAndDrop } from "@fragiola/query-builder-react/drag-and-drop";
import { QueryBuilder } from "#/components/ui/query-builder";

// The same query under each condition, beside the default: a palette class
// on the root (the template's className: the rings and the "on" colours
// take it), each density (the rows, the controls and the nesting follow the
// spacing scale), right-to-left (handles at the right, children stepping in
// from the right), and the other design axes on a frame. The second rule is
// invalid in every frame (its age is negative): red strokes and red text.
// Drag a grip to see the drop line. Dark comes from the toolbar.

const FIELDS: readonly FieldConfig[] = [
    { name: "name", label: "Name", datatype: "text" },
    {
        name: "age",
        label: "Age",
        datatype: "number",
        validator: (rule) => typeof rule.value === "number" && rule.value >= 0,
    },
    { name: "active", label: "Active", datatype: "boolean" },
];

const QUERY: QueryDocumentJson = {
    version: 1,
    query: {
        type: "group",
        combinator: "and",
        rules: [
            { type: "rule", field: "name", operator: "contains", value: "an" },
            { type: "rule", field: "age", operator: ">", value: -1 },
            {
                type: "group",
                combinator: "or",
                not: true,
                rules: [
                    {
                        type: "rule",
                        field: "active",
                        operator: "=",
                        value: true,
                    },
                ],
            },
        ],
    },
};

const FEATURES = [dragAndDrop()];

const frames: {
    label: string;
    className?: string;
    attrs?: Record<string, string>;
}[] = [
    { label: "default" },
    { label: "palette-surface-blue", className: "palette-surface-blue" },
    { label: "palette-surface-rose", className: "palette-surface-rose" },
    { label: "dir=rtl", attrs: { dir: "rtl" } },
    { label: "density compact", attrs: { "data-density": "compact" } },
    { label: "density spacious", attrs: { "data-density": "spacious" } },
    { label: "radius flat", attrs: { "data-radius": "flat" } },
    { label: "radius full", attrs: { "data-radius": "full" } },
    { label: "text large", attrs: { "data-text": "large" } },
    { label: "elevation flat", attrs: { "data-elevation": "flat" } },
    { label: "elevation raised", attrs: { "data-elevation": "raised" } },
    { label: "motion none", attrs: { "data-motion": "none" } },
];

export default function QueryBuilderMatrix() {
    return (
        <div className="grid w-[80rem] max-w-full grid-cols-1 gap-6 lg:grid-cols-2">
            {frames.map(({ label, className, attrs }) => (
                <figure
                    key={label}
                    className="flex min-w-0 flex-col gap-2"
                    {...attrs}
                >
                    <figcaption className="text-xs text-palette-accent/85">
                        {label}
                    </figcaption>
                    <QueryBuilder.Template.Simple
                        fields={FIELDS}
                        defaultQuery={QUERY}
                        features={FEATURES}
                        aria-label={label}
                        className={className}
                    />
                </figure>
            ))}
        </div>
    );
}
