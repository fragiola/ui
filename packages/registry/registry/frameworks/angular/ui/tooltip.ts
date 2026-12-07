import { NgTemplateOutlet } from "@angular/common";
import { Component, computed, Directive, inject, input } from "@angular/core";
import {
    type Align,
    type Side,
    TooltipPopup,
    TooltipPortal,
    TooltipPositioner,
    TooltipProvider as TooltipProviderPrimitive,
    TooltipRoot as TooltipRootPrimitive,
    TooltipTrigger as TooltipTriggerPrimitive,
} from "@fragiola/primitives-angular/tooltip";
import { popup } from "#/families/popup";
import { POSITIONER_DEFAULTS, TemplatePart } from "#/lib/base";
import { cn } from "#/lib/cn";

// Tooltip — a transient text label that appears on hover or focus, in
// Angular (React's: ui/tooltip.tsx, which says why it is `popup.tooltip` and
// not `popup.content`). The Provider groups tooltips and coordinates their
// delay (behaviour, not style). The trigger is the consumer's element
// (`fuiClickableButton` beside it for a button's look); Content takes the
// positioner's placement, as Popover's does.
//
//   <ng-container fuiTooltipProvider>              renders no element
//     <ng-container fuiTooltipRoot>
//       <button fuiTooltipTrigger fuiClickableButton variant="outline">Hover</button>
//       <ng-template fuiTooltipContent side="inline-end">Add to library</ng-template>
//     </ng-container>
//   </ng-container>

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** Provider — coordinates the delay of the tooltips inside it. It renders no element. */
@Directive({
    selector: "[fuiTooltipProvider]",
    hostDirectives: [
        {
            directive: TooltipProviderPrimitive,
            inputs: ["delay", "closeDelay", "timeout"],
        },
    ],
    host: { "data-slot": "tooltip-provider" },
})
export class TooltipProvider {}

/** Root — holds the tooltip's state (`[(open)]`, `delay`, `disabled`). It renders no element. */
@Directive({
    selector: "[fuiTooltipRoot]",
    hostDirectives: [
        {
            directive: TooltipRootPrimitive,
            inputs: [
                "open",
                "defaultOpen",
                "handle",
                "triggerId",
                "defaultTriggerId",
                "delay",
                "closeDelay",
                "disabled",
            ],
            outputs: ["openChange", "openChangeDetails", "openChangeComplete"],
        },
    ],
    host: { "data-slot": "tooltip" },
})
export class TooltipRoot {}

/** Trigger — the consumer's element. */
@Directive({
    selector: "[fuiTooltipTrigger]",
    hostDirectives: [
        {
            directive: TooltipTriggerPrimitive,
            inputs: ["handle", "payload", "id"],
        },
    ],
    host: { "data-slot": "tooltip-trigger" },
})
export class TooltipTrigger {}

/** The portal, positioner and popup around a Content's template. */
@Component({
    selector: "fui-tooltip-frame",
    imports: [TooltipPortal, TooltipPositioner, TooltipPopup, NgTemplateOutlet],
    host: { class: "contents" },
    template: `<ng-container *tooltipPortal><div tooltipPositioner [class]="positionerClass" [collisionPadding]="content.collisionPadding" [side]="content.side()" [align]="content.align()" [sideOffset]="content.sideOffset()" [alignOffset]="content.alignOffset()"><div tooltipPopup data-slot="tooltip-content" [class]="content.classes()"><ng-container [ngTemplateOutlet]="content.template" /></div></div></ng-container>`,
})
class TooltipFrame {
    protected readonly content = inject(TooltipContent);
    protected readonly positionerClass = "z-50 outline-none";
}

/** Content — the label (`popup.tooltip`), 4px from its trigger. */
@Directive({ selector: "[fuiTooltipContent]" })
export class TooltipContent extends TemplatePart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    readonly side = input<Side | undefined>(undefined);
    readonly align = input<Align | undefined>(undefined);
    readonly sideOffset = input<number>(4);
    readonly alignOffset = input<number | undefined>(undefined);
    readonly collisionPadding = POSITIONER_DEFAULTS.collisionPadding;
    readonly classes = computed(() => cn(popup.tooltip(), this.userClass()));
    protected readonly frame = TooltipFrame;
}

/** Tooltip's directives, for a component's `imports`. */
export const TOOLTIP = [
    TooltipProvider,
    TooltipRoot,
    TooltipTrigger,
    TooltipContent,
] as const;
