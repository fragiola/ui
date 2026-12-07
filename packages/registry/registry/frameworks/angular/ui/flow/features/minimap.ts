import { Component, computed, Directive, inject, input } from "@angular/core";
import {
    FlowMiniMapMaskDirective as FlowMiniMapMaskPrimitive,
    FlowMiniMapNodeDirective as FlowMiniMapNodePrimitive,
    FlowMiniMapDirective as FlowMiniMapPrimitive,
} from "@fragiola/flow-angular/minimap";
import { graph } from "#/families/graph";
import type { cn } from "#/lib/cn";
import { withClass } from "#/ui/flow/parts";

// The minimap's parts, styled (`minimap()` in the Root's features), in
// Angular (React's: ui/flow/features/minimap.tsx): each composes the
// package's `/minimap` entry, so a flow without a minimap ships none of it.
// MiniMap draws a MiniMapNode per node and the MiniMapMask unless given
// content of its own — these styled ones.

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** MiniMapNode — a node in the minimap (`<svg:rect>`): its box, `ring` while selected. */
@Directive({
    selector: "[fuiFlowMiniMapNode]",
    hostDirectives: [
        { directive: FlowMiniMapNodePrimitive, inputs: ["nodeId"] },
    ],
    host: { "data-slot": "flow-minimap-node", "[class]": "classes()" },
})
export class FlowMiniMapNode {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        withClass(graph.minimapNode(), this.userClass()),
    );
}

/** MiniMapMask — what the root does not show, veiled (`<svg:path>`). */
@Directive({
    selector: "[fuiFlowMiniMapMask]",
    hostDirectives: [FlowMiniMapMaskPrimitive],
    host: { "data-slot": "flow-minimap-mask", "[class]": "classes()" },
})
export class FlowMiniMapMask {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        withClass(graph.minimapMask(), this.userClass()),
    );
}

/**
 * MiniMap — a small map of the flow, on the consumer's `<svg>`, raised at
 * the canvas's bottom end corner; a drag on it pans and its wheel zooms the
 * flow. Inside the Root, outside the Viewport. Its size is `width` ×
 * `height` pixels (200 × 150). An `img` of the flow: "Minimap" unless
 * named.
 */
@Component({
    selector: "[fuiFlowMiniMap]",
    imports: [FlowMiniMapNode, FlowMiniMapMask],
    hostDirectives: [
        {
            directive: FlowMiniMapPrimitive,
            inputs: ["width", "height", "inversePan", "zoomStep"],
            outputs: ["minimapClick"],
        },
    ],
    host: {
        "data-slot": "flow-minimap",
        role: "img",
        "[attr.aria-label]": "ariaLabel()",
        "[class]": "classes()",
    },
    template: `<ng-content>@for (entry of map.state().view.nodes; track entry.nodeId) {<svg:rect fuiFlowMiniMapNode [nodeId]="entry.nodeId" />}<svg:path fuiFlowMiniMapMask /></ng-content>`,
})
export class FlowMiniMap {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    readonly ariaLabel = input<string>("Minimap", { alias: "aria-label" });
    protected readonly map = inject(FlowMiniMapPrimitive);
    protected readonly classes = computed(() =>
        withClass(graph.minimap(), this.userClass()),
    );
}
