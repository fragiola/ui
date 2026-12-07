import { computed, Directive, input, numberAttribute } from "@angular/core";
import { timeline } from "#/families/timeline";
import { cn } from "#/lib/cn";
import type { ClassValue } from "./parts";

// The pieces the package leaves to the app, styled, in Angular (React's:
// ui/gantt/layout.tsx): the list's header in the scale (a column header per
// list column in the top scale row, the list's place in the others) and a
// task's name in its cell. None of them reads the model: they are
// directives on the consumer's elements, which a ScaleRow holds before its
// cells' template.
//
//   <div fuiGanttScaleRow [index]="index">
//     @if (index === 0) { <div fuiGanttListHeader>Task</div> } @else { <div fuiGanttListSpacer></div> }
//     <ng-template ganttScaleRowItem let-cell>…</ng-template>
//   </div>

/**
 * ListHeader — a list column's header in the top scale row
 * (`role="columnheader"`): sticky at the inline start over the scale cells,
 * as wide as its column (`[column]`, 0 the name, the default) and, after
 * the name, sticking after the columns before it — as the Cells do.
 */
@Directive({
    selector: "[fuiGanttListHeader]",
    host: {
        role: "columnheader",
        "data-slot": "gantt-list-header",
        "[class]": "classes()",
        "[style.inset-inline-start]": "offset()",
    },
})
export class GanttListHeader {
    /** the list column it heads: 0, the name (the default), 1, … */
    readonly column = input(0, { transform: numberAttribute });
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn(
            timeline.listHeader(),
            this.column() === 0 && timeline.listHeaderName(),
            this.userClass(),
        ),
    );
    protected readonly offset = computed(() =>
        this.column() === 0
            ? null
            : `calc(var(--gantt-name) + ${this.column() - 1} * var(--gantt-column))`,
    );
}

/**
 * ListSpacer — the list's place in a scale row below the top one: as wide
 * as the whole list (the Root's `columns`), sticky and opaque, hidden from
 * assistive technology.
 */
@Directive({
    selector: "[fuiGanttListSpacer]",
    host: {
        "aria-hidden": "true",
        "data-slot": "gantt-list-spacer",
        "[class]": "classes()",
    },
})
export class GanttListSpacer {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn(timeline.listSpacer(), this.userClass()),
    );
}

/**
 * TaskName — a task's name in the name Cell, after its Toggle: takes the
 * rest of the cell, truncated.
 */
@Directive({
    selector: "[fuiGanttTaskName]",
    host: { "data-slot": "gantt-task-name", "[class]": "classes()" },
})
export class GanttTaskName {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn(timeline.name(), this.userClass()),
    );
}
