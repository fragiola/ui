import { computed, Directive, input } from "@angular/core";
import { FlowNodeDirective as FlowNodePrimitive } from "@fragiola/flow-angular";
import { graph } from "#/families/graph";
import type { cn } from "#/lib/cn";
import { withClass } from "#/ui/flow/parts";

// Pieces the package leaves to the app, as parts, in Angular (React's:
// ui/flow/layout.tsx): a sub-flow's Group (the package's node wearing the
// group's member: no element marks a parent node, so the app picks the part
// for the node it draws as a group), its GroupLabel, and a Panel over the
// canvas.

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** A piece's class: its member's (`own`) merged with the consumer's. */
@Directive()
abstract class FlowLayoutPart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected abstract readonly own: string;
    protected readonly classes = computed(() =>
        withClass(this.own, this.userClass()),
    );
}

/**
 * Group — a sub-flow's parent node (`subflows()`, `[fuiFlowGroup]="node"`):
 * the package's node as a dashed region, the size the document gives it.
 * Draw it before its children in the nodes' list, so it is under them. A
 * `group`: name it with `aria-label`, or its GroupLabel's text does.
 */
@Directive({
    selector: "[fuiFlowGroup]",
    hostDirectives: [
        { directive: FlowNodePrimitive, inputs: ["flowNode: fuiFlowGroup"] },
    ],
    host: { "data-slot": "flow-group", role: "group", "[class]": "classes()" },
})
export class FlowGroup extends FlowLayoutPart {
    protected readonly own = graph.group();
}

/** GroupLabel — a group's name, at its top start corner. */
@Directive({
    selector: "[fuiFlowGroupLabel]",
    host: { "data-slot": "flow-group-label", "[class]": "classes()" },
})
export class FlowGroupLabel extends FlowLayoutPart {
    protected readonly own = graph.groupLabel();
}

/**
 * Panel — a panel of the app's over the canvas (a legend, a list of nodes
 * to add): inside the Root, outside the Viewport, at its top start corner
 * unless placed by its class. It marks itself so that a press on it pans
 * nothing and its wheel scrolls it, not the view (`data-flow-no-gesture`,
 * `data-flow-no-wheel`).
 */
@Directive({
    selector: "[fuiFlowPanel]",
    host: {
        "data-slot": "flow-panel",
        "data-flow-no-gesture": "",
        "data-flow-no-wheel": "",
        "[class]": "classes()",
    },
})
export class FlowPanel extends FlowLayoutPart {
    protected readonly own = graph.panel();
}
