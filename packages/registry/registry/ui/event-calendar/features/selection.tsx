"use client";

import {
    Selection as SelectionPrimitive,
    type SelectionProps,
    type SelectionState,
} from "@fragiola/calendar-react/selection";
import { schedule } from "#/families/schedule";
import { cn } from "#/lib/cn";

// The selection feature's part (`@fragiola/calendar-react/selection`): the
// highlight of the range selected, laid out as an event in a Column, a Week
// or the AllDayRow. Only this file imports the entry, so a calendar that
// never selects does not ship it.

// The selected range: a solid `ring` box over a faint `ring` fill, dashed
// while it is drawn (`pending`, read from the state: no attribute marks
// it). Hidden from assistive technology (the days and slots carry
// `data-selected`).
function Selection({ className, ...props }: SelectionProps) {
    return (
        <SelectionPrimitive
            data-slot="event-calendar-selection"
            className={(state: SelectionState) =>
                cn(
                    schedule.selection(),
                    state.pending && schedule.pending(),
                    typeof className === "function"
                        ? className(state)
                        : className,
                )
            }
            {...props}
        />
    );
}

export { Selection };
