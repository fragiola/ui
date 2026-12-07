import { Component, computed, Directive, inject, input } from "@angular/core";
import {
    FlowControlsDirective as FlowControlsPrimitive,
    FlowFitViewDirective as FlowFitViewPrimitive,
    FlowToggleInteractiveDirective as FlowToggleInteractivePrimitive,
    FlowZoomInDirective as FlowZoomInPrimitive,
    FlowZoomOutDirective as FlowZoomOutPrimitive,
} from "@fragiola/flow-angular";
import {
    LucideLock,
    LucideLockOpen,
    LucideMaximize,
    LucideMinus,
    LucidePlus,
} from "@lucide/angular";
import { clickable } from "#/atoms/clickable";
import { graph } from "#/families/graph";
import { cn } from "#/lib/cn";
import { ButtonGroupRoot } from "#/ui/button-group";
import { withClass } from "#/ui/flow/parts";

// The viewport's buttons, composed from the registry, in Angular (React's:
// ui/flow/controls.tsx): Controls is a vertical Button Group, raised over
// the canvas, and each button an icon Clickable (`variant="icon"`, square,
// small) on the consumer's `<button>`, which the package's directive drives
// — its action, its `disabled` while the engine refuses it
// (`data-disabled`) and the lock's `aria-pressed` are the package's. Each
// has an icon and an English name unless given content or an `aria-label`
// of the app's (the package writes no text).
//
//   <div fuiFlowControls>
//     <button fuiFlowZoomIn></button>
//     <button fuiFlowZoomOut></button>
//     <button fuiFlowFitView></button>
//     <button fuiFlowToggleInteractive></button>
//   </div>

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** The icon Clickable a control button wears (its `disabled` dims it). */
function iconButton(disabled: boolean): string {
    return clickable({
        variant: "icon",
        shape: "square",
        size: "sm",
        disabled: disabled || undefined,
    });
}

/**
 * Controls — inside the Root, outside the Viewport, at its bottom start
 * corner: a vertical Button Group. A `group`: "Flow controls" unless named.
 */
@Directive({
    selector: "[fuiFlowControls]",
    hostDirectives: [FlowControlsPrimitive, ButtonGroupRoot],
    host: {
        "data-slot": "flow-controls",
        "[attr.data-orientation]": "'vertical'",
        "[attr.aria-label]": "ariaLabel()",
        "[class]": "classes()",
    },
})
export class FlowControls {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    readonly ariaLabel = input<string>("Flow controls", {
        alias: "aria-label",
    });
    protected readonly classes = computed(() =>
        withClass(graph.controls(), this.userClass()),
    );
}

/** ZoomIn — zooms in by a step around the root's centre. */
@Component({
    selector: "[fuiFlowZoomIn]",
    imports: [LucidePlus],
    hostDirectives: [
        { directive: FlowZoomInPrimitive, inputs: ["disabled", "duration"] },
    ],
    host: {
        "data-slot": "flow-zoom-in",
        "[attr.aria-label]": "ariaLabel()",
        "[class]": "classes()",
    },
    template: `<ng-content><svg lucidePlus aria-hidden="true"></svg></ng-content>`,
})
export class FlowZoomIn {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    readonly ariaLabel = input<string>("Zoom in", { alias: "aria-label" });
    readonly #button = inject(FlowZoomInPrimitive);
    protected readonly classes = computed(() =>
        cn(iconButton(this.#button.state().disabled), this.userClass()),
    );
}

/** ZoomOut — zooms out by a step around the root's centre. */
@Component({
    selector: "[fuiFlowZoomOut]",
    imports: [LucideMinus],
    hostDirectives: [
        { directive: FlowZoomOutPrimitive, inputs: ["disabled", "duration"] },
    ],
    host: {
        "data-slot": "flow-zoom-out",
        "[attr.aria-label]": "ariaLabel()",
        "[class]": "classes()",
    },
    template: `<ng-content><svg lucideMinus aria-hidden="true"></svg></ng-content>`,
})
export class FlowZoomOut {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    readonly ariaLabel = input<string>("Zoom out", { alias: "aria-label" });
    readonly #button = inject(FlowZoomOutPrimitive);
    protected readonly classes = computed(() =>
        cn(iconButton(this.#button.state().disabled), this.userClass()),
    );
}

/** FitView — fits every node (or `nodeIds`) in view. */
@Component({
    selector: "[fuiFlowFitView]",
    imports: [LucideMaximize],
    hostDirectives: [
        {
            directive: FlowFitViewPrimitive,
            inputs: [
                "disabled",
                "duration",
                "padding",
                "nodeIds",
                "includeHidden",
                "minZoom",
                "maxZoom",
            ],
        },
    ],
    host: {
        "data-slot": "flow-fit-view",
        "[attr.aria-label]": "ariaLabel()",
        "[class]": "classes()",
    },
    template: `<ng-content><svg lucideMaximize aria-hidden="true"></svg></ng-content>`,
})
export class FlowFitView {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    readonly ariaLabel = input<string>("Fit view", { alias: "aria-label" });
    readonly #button = inject(FlowFitViewPrimitive);
    protected readonly classes = computed(() =>
        cn(iconButton(this.#button.state().disabled), this.userClass()),
    );
}

/**
 * ToggleInteractive — locks the flow (no dragging, connecting or
 * selecting; pan and zoom stay) and unlocks it: a toggle, pressed while
 * locked, its icon the lock's state.
 */
@Component({
    selector: "[fuiFlowToggleInteractive]",
    imports: [LucideLock, LucideLockOpen],
    hostDirectives: [FlowToggleInteractivePrimitive],
    host: {
        "data-slot": "flow-toggle-interactive",
        "[attr.aria-label]": "ariaLabel()",
        "[class]": "classes()",
    },
    template: `<ng-content>@if (toggle.state().interactive) {<svg lucideLockOpen aria-hidden="true"></svg>} @else {<svg lucideLock aria-hidden="true"></svg>}</ng-content>`,
})
export class FlowToggleInteractive {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    readonly ariaLabel = input<string>("Lock", { alias: "aria-label" });
    protected readonly toggle = inject(FlowToggleInteractivePrimitive);
    protected readonly classes = computed(() =>
        cn(
            iconButton(false),
            withClass(graph.toggleInteractive(), this.userClass()),
        ),
    );
}
