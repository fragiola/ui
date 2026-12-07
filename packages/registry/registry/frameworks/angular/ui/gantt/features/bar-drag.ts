import { NgTemplateOutlet } from "@angular/common";
import {
    Component,
    computed,
    contentChild,
    Directive,
    input,
    TemplateRef,
} from "@angular/core";
import {
    type DragPreviewState,
    GanttDragPreviewDirective as GanttDragPreviewPrimitive,
    GanttProgressHandleDirective as GanttProgressHandlePrimitive,
    GanttResizeHandleDirective as GanttResizeHandlePrimitive,
} from "@fragiola/gantt-angular/drag";
import { timeline } from "#/families/timeline";
import { cn } from "#/lib/cn";
import { type ClassName, type ClassValue, withStateClass } from "../parts";

// The drag feature's parts (`@fragiola/gantt-angular/drag`), in Angular
// (React's: ui/gantt/features/bar-drag.tsx): the handles a bar renders and
// the preview of the candidate span. Only this file imports the entry, so
// a chart that never drags does not ship it. The bar itself is moved by a
// press on it, or by the keyboard (Space on a focused timeline cell, then
// the arrows).

/**
 * ResizeHandle — a handle that resizes its bar from `edge` (`start` or
 * `end`), inside a Bar: a strip on that edge, the cursor its axis, a short
 * grip while the bar is hovered. A summary's and a milestone's bar hide it.
 * Hidden from assistive technology: the keyboard resizes a grabbed bar
 * with Shift and the arrows.
 */
@Directive({
    selector: "[fuiGanttResizeHandle]",
    hostDirectives: [
        {
            directive: GanttResizeHandlePrimitive,
            inputs: ["ganttResizeHandle: edge"],
        },
    ],
    host: { "data-slot": "gantt-resize-handle", "[class]": "classes()" },
})
export class GanttResizeHandle {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn(timeline.resizeHandle(), this.userClass()),
    );
}

/**
 * ProgressHandle — a handle that sets its bar's progress: put it inside the
 * Progress, so it sits at the progress's end — a knob below the bar, shown
 * while the bar is hovered.
 */
@Directive({
    selector: "[fuiGanttProgressHandle]",
    hostDirectives: [GanttProgressHandlePrimitive],
    host: { "data-slot": "gantt-progress-handle", "[class]": "classes()" },
})
export class GanttProgressHandle {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn(timeline.progressHandle(), this.userClass()),
    );
}

/**
 * DragPreview — the candidate span of a drag, once inside the Root: a
 * dashed `ring` box where the bar would land, solid for a keyboard drag,
 * `palette-danger` when refused. Its content (the candidate dates) is the
 * app's: an `<ng-template let-preview>` inside, given the preview's state
 * (React's children function).
 */
@Component({
    selector: "[fuiGanttDragPreview]",
    imports: [GanttDragPreviewPrimitive, NgTemplateOutlet],
    host: { class: "contents" },
    template: `<div *ganttDragPreview="let preview" data-slot="gantt-drag-preview" [class]="classes()(preview)">@if (content(); as content) {<ng-container [ngTemplateOutlet]="content" [ngTemplateOutletContext]="{ $implicit: preview }" />}</div>`,
})
export class GanttDragPreview {
    readonly userClass = input<ClassName<DragPreviewState>>("", {
        alias: "class",
    });
    protected readonly content =
        contentChild<TemplateRef<{ $implicit: DragPreviewState }>>(TemplateRef);
    protected readonly classes = computed(() =>
        withStateClass(
            (state: DragPreviewState) =>
                cn(
                    timeline.dragPreview(),
                    state.preview?.refused && timeline.danger(),
                ),
            this.userClass(),
        ),
    );
}
