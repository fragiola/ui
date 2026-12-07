import { Component, computed, inject, input } from "@angular/core";
import {
    FlowNodeResizerDirective as FlowNodeResizerPrimitive,
    FlowResizeHandleDirective as FlowResizeHandlePrimitive,
    RESIZE_POSITIONS,
} from "@fragiola/flow-angular/resize";
import { graph } from "#/families/graph";
import type { cn } from "#/lib/cn";
import { withClass } from "#/ui/flow/parts";

// The node resizer's parts, styled (`resize()` in the Root's features), in
// Angular (React's: ui/flow/features/resize.tsx): each composes the
// package's `/resize` entry, so a flow that resizes nothing ships none of
// it. NodeResizer draws a ResizeHandle at each corner and side unless given
// its own — these styled ones.
//
// React's ResizeHandle gives a side `variant="line"` itself. Here the
// variant is the package's input, which a composing part cannot set: the
// NodeResizer's handles carry it, and a side handle of the app's is given
// `variant="line"` (as the package's own example does).

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/**
 * ResizeHandle — a corner or side its node is resized from (`position`);
 * a side is a line (`variant="line"`). With `keyboard()` it takes focus and
 * the arrows resize: name it (`aria-label`, "Resize from the top left
 * corner"). A corner draws the handle's mark unless given content.
 */
@Component({
    selector: "[fuiFlowResizeHandle]",
    hostDirectives: [
        {
            directive: FlowResizeHandlePrimitive,
            inputs: ["position", "nodeId", "direction", "variant"],
        },
    ],
    host: { "data-slot": "flow-resize-handle", "[class]": "classes()" },
    template: `<ng-content>@if (corner()) {<span data-slot="flow-resize-mark" aria-hidden="true" [class]="mark"></span>}</ng-content>`,
})
export class FlowResizeHandle {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    readonly #primitive = inject(FlowResizeHandlePrimitive);
    protected readonly mark = graph.resizeMark();
    protected readonly corner = computed(
        () => this.#primitive.state()?.position.includes("-") ?? false,
    );
    protected readonly classes = computed(() =>
        withClass(graph.resizeHandle(), this.userClass()),
    );
}

/**
 * NodeResizer — a node's resizer, inside its Node: render it while the
 * node may be resized (while it is selected, say). Its limits (`minWidth`,
 * …, `keepAspectRatio`, `direction`) are the node's own.
 */
@Component({
    selector: "[fuiFlowNodeResizer]",
    imports: [FlowResizeHandle],
    hostDirectives: [
        {
            directive: FlowNodeResizerPrimitive,
            inputs: [
                "nodeId",
                "minWidth",
                "minHeight",
                "maxWidth",
                "maxHeight",
                "keepAspectRatio",
                "direction",
            ],
        },
    ],
    host: { "data-slot": "flow-node-resizer" },
    template: `<ng-content>@for (position of positions; track position) {<div fuiFlowResizeHandle [position]="position" [nodeId]="resizer.nodeId()" [variant]="position.includes('-') ? undefined : 'line'"></div>}</ng-content>`,
})
export class FlowNodeResizer {
    protected readonly resizer = inject(FlowNodeResizerPrimitive);
    protected readonly positions = RESIZE_POSITIONS;
}
