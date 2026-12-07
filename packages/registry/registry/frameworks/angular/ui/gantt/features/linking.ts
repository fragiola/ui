import { Component, computed, Directive, input } from "@angular/core";
import {
    GanttLinkHandleDirective as GanttLinkHandlePrimitive,
    GanttLinkPreviewDirective as GanttLinkPreviewPrimitive,
    type LinkPreviewState,
} from "@fragiola/gantt-angular/linking";
import { timeline } from "#/families/timeline";
import { cn } from "#/lib/cn";
import { type ClassName, type ClassValue, withStateClass } from "../parts";

// The linking feature's parts (`@fragiola/gantt-angular/linking`), in
// Angular (React's: ui/gantt/features/linking.tsx): the handles a bar
// renders to draw a link from either end of its task, and the link being
// drawn. Only this file imports the entry. Enter on a focused timeline cell
// links by keyboard.

/**
 * LinkHandle — a handle that starts a link from its bar's `end` (`start` or
 * `finish`), inside a Bar: a `ring` ring past that end, shown while the
 * row's timeline cell is hovered, the cursor a crosshair. Hidden from
 * assistive technology.
 */
@Directive({
    selector: "[fuiGanttLinkHandle]",
    hostDirectives: [
        {
            directive: GanttLinkHandlePrimitive,
            inputs: ["ganttLinkHandle: end"],
        },
    ],
    host: { "data-slot": "gantt-link-handle", "[class]": "classes()" },
})
export class GanttLinkHandle {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn(timeline.linkHandle(), this.userClass()),
    );
}

/**
 * LinkPreview — the link being drawn, once inside the Root (with Links: the
 * adapter moves its path into their layer): a dashed `ring` stroke,
 * `palette-danger` while the target is refused.
 */
@Component({
    selector: "[fuiGanttLinkPreview]",
    imports: [GanttLinkPreviewPrimitive],
    host: { class: "contents" },
    template: `<svg:path *ganttLinkPreview="let preview" data-slot="gantt-link-preview" [class]="classes()(preview)" />`,
})
export class GanttLinkPreview {
    readonly userClass = input<ClassName<LinkPreviewState>>("", {
        alias: "class",
    });
    protected readonly classes = computed(() =>
        withStateClass(
            (state: LinkPreviewState) =>
                cn(
                    timeline.linkPreview(),
                    state.preview?.refused && timeline.danger(),
                ),
            this.userClass(),
        ),
    );
}
