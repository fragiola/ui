import { Component, computed, input } from "@angular/core";
import {
    type DropIndicatorState,
    GanttDropIndicatorDirective as GanttDropIndicatorPrimitive,
} from "@fragiola/gantt-angular/reorder";
import { timeline } from "#/families/timeline";
import { cn } from "#/lib/cn";
import { type ClassName, withStateClass } from "../parts";

// The reorder feature's part (`@fragiola/gantt-angular/reorder`), in
// Angular (React's: ui/gantt/features/reorder.tsx): where a dragged row
// lands. Only this file imports the entry. A row is dragged by its list
// cell, or moved and indented with Alt and the arrows.

/**
 * DropIndicator — the drop indicator, once inside the Root: a `ring` line
 * before or after the target row, a `ring` box around a summary the row
 * would go inside, `palette-danger` when the move is refused.
 */
@Component({
    selector: "[fuiGanttDropIndicator]",
    imports: [GanttDropIndicatorPrimitive],
    host: { class: "contents" },
    template: `<div *ganttDropIndicator="let drop" data-slot="gantt-drop-indicator" [class]="classes()(drop)"></div>`,
})
export class GanttDropIndicator {
    readonly userClass = input<ClassName<DropIndicatorState>>("", {
        alias: "class",
    });
    protected readonly classes = computed(() =>
        withStateClass(
            (state: DropIndicatorState) =>
                cn(
                    timeline.dropIndicator(),
                    state.indicator?.refused && timeline.danger(),
                ),
            this.userClass(),
        ),
    );
}
