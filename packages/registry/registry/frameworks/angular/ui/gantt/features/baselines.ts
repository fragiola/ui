import { Component, computed, input } from "@angular/core";
import {
    type BaselineState,
    GanttBaselineDirective as GanttBaselinePrimitive,
} from "@fragiola/gantt-angular/baselines";
import { timeline } from "#/families/timeline";
import { type ClassName, withClass } from "../parts";

// The baselines feature's part (`@fragiola/gantt-angular/baselines`), in
// Angular (React's: ui/gantt/features/baselines.tsx): a task's planned
// span, beside its bar. Only this file imports the entry.

/**
 * Baseline — a task's baseline (nothing for a task without one), inside a
 * TimelineCell, beside the Bar: a `line` ghost under the bar.
 */
@Component({
    selector: "[fuiGanttBaseline]",
    imports: [GanttBaselinePrimitive],
    host: { class: "contents" },
    template: `<div *ganttBaseline="let baseline" data-slot="gantt-baseline" [class]="classOf(baseline)"></div>`,
})
export class GanttBaseline {
    readonly userClass = input<ClassName<BaselineState>>("", {
        alias: "class",
    });
    private readonly classes = computed(() =>
        withClass(timeline.baseline(), this.userClass()),
    );
    protected classOf(state: BaselineState): string {
        const classes = this.classes();
        return typeof classes === "function" ? classes(state) : classes;
    }
}
