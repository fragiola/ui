"use client";

import {
    Baseline as BaselinePrimitive,
    type BaselineProps,
} from "@fragiola/gantt-react/baselines";
import { timeline } from "#/families/timeline";
import { withClass } from "../parts";

// The baselines feature's part (`@fragiola/gantt-react/baselines`): a task's
// planned span, beside its bar. Only this file imports the entry.

// A task's baseline (nothing for a task without one), inside a
// TimelineCell, beside the Bar: a `line` ghost under the bar.
function Baseline({ className, ...props }: BaselineProps) {
    return (
        <BaselinePrimitive
            data-slot="gantt-baseline"
            className={withClass(timeline.baseline(), className)}
            {...props}
        />
    );
}

export { Baseline };
