"use client";

import type * as React from "react";
import { timeline } from "#/families/timeline";
import { cn } from "#/lib/cn";

// The pieces the package leaves to the app, styled: the list's header in the
// scale (a column header per list column in the top scale row, the list's
// place in the others) and a task's name in its cell. None of them reads the
// model: they are markup the parts' children and `render` functions place.
//
//   function scaleRow(_row: ScaleRow, index: number) {
//       return (
//           <Gantt.ScaleRow
//               index={index}
//               render={(props) => (
//                   <div {...props}>
//                       {index === 0 ? <Gantt.ListHeader>Task</Gantt.ListHeader>
//                                    : <Gantt.ListSpacer />}
//                       {props.children}
//                   </div>
//               )}
//           >
//               {scaleCell}
//           </Gantt.ScaleRow>
//       );
//   }

type ListHeaderProps = React.ComponentProps<"div"> & {
    /** the list column it heads: 0, the name (the default), 1, … */
    column?: number | undefined;
};

// A list column's header in the top scale row (`role="columnheader"`): sticky
// at the inline start over the scale cells, as wide as its column and, after
// the name, sticking after the columns before it — as the Cells do.
function ListHeader({
    column = 0,
    className,
    style,
    ...props
}: ListHeaderProps) {
    return (
        // biome-ignore lint/a11y/useFocusableInteractive: the treegrid's roving focus is on its rows' cells
        // biome-ignore lint/a11y/useSemanticElements: a header cell of the treegrid's header row
        <div
            role="columnheader"
            data-slot="gantt-list-header"
            className={cn(
                timeline.listHeader(),
                column === 0 && timeline.listHeaderName(),
                className,
            )}
            style={
                column === 0
                    ? style
                    : {
                          insetInlineStart: `calc(var(--gantt-name) + ${column - 1} * var(--gantt-column))`,
                          ...style,
                      }
            }
            {...props}
        />
    );
}

// The list's place in a scale row below the top one: as wide as the whole
// list (the Root's `columns`), sticky and opaque, hidden from assistive
// technology.
function ListSpacer({ className, ...props }: React.ComponentProps<"div">) {
    return (
        <div
            aria-hidden="true"
            data-slot="gantt-list-spacer"
            className={cn(timeline.listSpacer(), className)}
            {...props}
        />
    );
}

// A task's name in the name Cell, after its Toggle: takes the rest of the
// cell, truncated.
function TaskName({ className, ...props }: React.ComponentProps<"span">) {
    return (
        <span
            data-slot="gantt-task-name"
            className={cn(timeline.name(), className)}
            {...props}
        />
    );
}

export { ListHeader, ListSpacer, TaskName };
