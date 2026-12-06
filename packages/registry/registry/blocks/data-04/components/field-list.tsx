"use client";

import type {
    AreaName,
    AreaState,
    RenderedProps,
} from "@fragiola/pivot-table-react";
import { type Ref, useId } from "react";
import { FIELDS, fieldLabel } from "#/blocks/data-04/data";
import { cn } from "#/lib/cn";
import { PivotTable } from "#/ui/pivot-table";

const AREAS: { area: AreaName; label: string }[] = [
    { area: "unused", label: "Fields" },
    { area: "rows", label: "Rows" },
    { area: "cols", label: "Columns" },
    { area: "values", label: "Values" },
];

// The pivot's field list, beside the report: the fields not in use, the
// rows, the columns and the values, each a labelled area of chips — a
// field with its filter, a value with its aggregator menu. Drag a field to
// another area, or press Space on it, the arrows, then Enter. It is its
// own `pivot` container, so its areas stack in a narrow column and sit two
// by two, then four abreast, when it spans the block.
export function FieldList({
    id,
    headingRef,
    className,
}: {
    id?: string;
    headingRef?: Ref<HTMLHeadingElement>;
    className?: string;
}) {
    const prefix = useId();
    const titleId = `${prefix}-title`;
    return (
        <aside
            id={id}
            aria-labelledby={titleId}
            className={cn(
                "@container/pivot flex min-w-0 flex-col gap-3",
                className,
            )}
        >
            <div className="flex flex-col gap-1">
                <h2
                    id={titleId}
                    ref={headingRef}
                    tabIndex={-1}
                    className="font-semibold outline-none"
                >
                    Report fields
                </h2>
                <p className="text-xs text-palette-accent/85">
                    Drag a field between the areas, or press Space on it, then
                    the arrows and Enter.
                </p>
            </div>
            <PivotTable.Areas>
                {AREAS.map(({ area, label }) => (
                    <PivotTable.Zone key={area}>
                        <PivotTable.AreaLabel id={`${prefix}-${area}`}>
                            {label}
                        </PivotTable.AreaLabel>
                        <PivotTable.Area
                            area={area}
                            aria-labelledby={`${prefix}-${area}`}
                            render={renderArea}
                        >
                            {area === "values" ? renderValue : renderField}
                        </PivotTable.Area>
                    </PivotTable.Zone>
                ))}
            </PivotTable.Areas>
        </aside>
    );
}

// The render functions read only their argument, so they live outside the
// component: each is called again only for an item that changed.

// An area: its chips, "None" while it has none, and the line where a drag
// would drop.
function renderArea(props: RenderedProps, state: AreaState) {
    return (
        <div {...props}>
            {props.children}
            {state.empty ? (
                <PivotTable.AreaEmpty>None</PivotTable.AreaEmpty>
            ) : null}
            <PivotTable.DropIndicator />
        </div>
    );
}

// A field's chip: its label and its filter.
function renderField(name: string) {
    const label = fieldLabel(name);
    return (
        <PivotTable.Field field={name}>
            <PivotTable.FieldLabel>{label}</PivotTable.FieldLabel>
            <PivotTable.FieldFilter field={name} label={label} />
        </PivotTable.Field>
    );
}

// A value's chip: its menu, named by its label ("Sum of Revenue").
function renderValue(valueId: string) {
    return (
        <PivotTable.Value valueId={valueId}>
            <PivotTable.ValueMenu valueId={valueId} fields={FIELDS} />
        </PivotTable.Value>
    );
}

// What follows the pointer while a field is dragged: its chip.
export function renderPreview(
    props: RenderedProps,
    state: { readonly field: string },
) {
    return (
        <div {...props}>
            <PivotTable.FieldLabel>
                {fieldLabel(state.field)}
            </PivotTable.FieldLabel>
        </div>
    );
}
