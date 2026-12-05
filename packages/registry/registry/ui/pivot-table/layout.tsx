"use client";

import type * as React from "react";
import { pivot } from "#/families/pivot";
import { cn } from "#/lib/cn";

// The layout pieces the package leaves to the app, each a plain element
// wearing its `pivot` member:
//
//   Frame        the table's scroll frame (`sheet`'s): put the Table in it.
//                With virtualization() it is the element that scrolls: give
//                it a height, and the feature its `scrollElement`.
//   Zone         an area with its label above it.
//   AreaLabel    an area's label (give it an `id`, the Area
//                `aria-labelledby` it).
//   AreaEmpty    what an empty area says, inside it.
//   FieldLabel   a field's or a value's label, truncated, inside its chip.
//   HeaderLabel  a header cell's content: its Toggle and its label, on one
//                line.

function Frame({ className, ...props }: React.ComponentProps<"div">) {
    return (
        <div
            data-slot="pivot-table-frame"
            className={cn(pivot.frame(), className)}
            {...props}
        />
    );
}

function Zone({ className, ...props }: React.ComponentProps<"div">) {
    return (
        <div
            data-slot="pivot-table-zone"
            className={cn(pivot.zone(), className)}
            {...props}
        />
    );
}

function AreaLabel({ className, ...props }: React.ComponentProps<"span">) {
    return (
        <span
            data-slot="pivot-table-area-label"
            className={cn(pivot.areaLabel(), className)}
            {...props}
        />
    );
}

function AreaEmpty({ className, ...props }: React.ComponentProps<"span">) {
    return (
        <span
            data-slot="pivot-table-area-empty"
            className={cn(pivot.areaEmpty(), className)}
            {...props}
        />
    );
}

function FieldLabel({ className, ...props }: React.ComponentProps<"span">) {
    return (
        <span
            data-slot="pivot-table-field-label"
            className={cn(pivot.fieldLabel(), className)}
            {...props}
        />
    );
}

function HeaderLabel({ className, ...props }: React.ComponentProps<"span">) {
    return (
        <span
            data-slot="pivot-table-header-label"
            className={cn(pivot.headerLabel(), className)}
            {...props}
        />
    );
}

export { AreaEmpty, AreaLabel, FieldLabel, Frame, HeaderLabel, Zone };
