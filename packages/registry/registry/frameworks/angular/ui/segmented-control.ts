import { Component, computed, Directive, inject, input } from "@angular/core";
import {
    SegmentedControlIndicator as SegmentedControlIndicatorPrimitive,
    SegmentedControlItem as SegmentedControlItemPrimitive,
    SegmentedControlItemText as SegmentedControlItemTextPrimitive,
    SegmentedControlRoot as SegmentedControlRootPrimitive,
} from "@fragiola/primitives-angular/segmented-control";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";

// Segmented Control — one value of a few, shown side by side (a view
// switcher, a unit, a density), in Angular (React's:
// ui/segmented-control.tsx, spec/segmented-control.md, the APG radio
// group): arrows move the focus and check, RTL swaps Left and Right.
// Primitives-backed in React (Base UI has none); Angular is on Fragiola
// Primitives only, so there is no bridge.
//
//   <div fuiSegmentedControlRoot aria-label="View" [(value)]="view">
//     <button fuiSegmentedControlItem value="list">
//       <svg lucideList aria-hidden="true"></svg>
//       <span fuiSegmentedControlItemText>List</span>
//     </button>
//   </div>
//
// The look composes the foundation:
//   Root       a control box (`box`): the `line` stroke, the control height
//              and radius, a 2px inner gap. A component: it renders the
//              Indicator after the consumer's Items.
//   Item       a segment; the checked one is `current` (`data-active`,
//              bound from the primitive's state, as React's render adds
//              it), the others secondary text with the `hover` fill.
//   Indicator  the `current` fill itself, which the primitive measures
//              against the checked Item and slides to it.
// No variant, no size: colour is the palette in scope.

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

const INNER_RADIUS = "rounded-[max(0px,calc(var(--radius-control)-2px))]";

/** The sliding `current` fill (the primitive's Indicator, structural). */
const INDICATOR = cn(
    foundation.current(),
    INNER_RADIUS,
    `
    absolute -z-10
    inset-s-(--segment-indicator-inset-inline-start)
    top-(--segment-indicator-inset-block-start)
    w-(--segment-indicator-inline-size)
    h-(--segment-indicator-block-size)
    transition-[inset-inline-start,top,width,height]
    duration-200 ease-out motion-reduce:transition-none
    `,
);

/** Root — the box holding the value (`[(value)]`, `null` for none), `orientation`, `disabled`, `name`. */
@Component({
    selector: "[fuiSegmentedControlRoot]",
    imports: [SegmentedControlIndicatorPrimitive],
    hostDirectives: [
        {
            directive: SegmentedControlRootPrimitive,
            inputs: [
                "value",
                "defaultValue",
                "disabled",
                "required",
                "name",
                "orientation",
                "loopFocus",
            ],
            outputs: ["valueChange", "valueChangeDetails"],
        },
    ],
    host: { "data-slot": "segmented-control", "[class]": "classes()" },
    template: `<ng-content /><span *segmentedControlIndicator data-slot="segmented-control-indicator" data-active="" [class]="indicator"></span>`,
})
export class SegmentedControlRoot {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly indicator = INDICATOR;
    protected readonly classes = computed(() =>
        cn(
            foundation.box(),
            foundation.disabled(),
            `
            relative isolate inline-flex min-h-control w-fit
            items-stretch gap-0.5 rounded-control p-0.5
            data-[orientation=vertical]:flex-col
            `,
            this.userClass(),
        ),
    );
}

/** Item — a segment (`value` required, `disabled`); `data-active` while checked. */
@Directive({
    selector: "[fuiSegmentedControlItem]",
    hostDirectives: [
        {
            directive: SegmentedControlItemPrimitive,
            inputs: ["value", "disabled", "id"],
        },
    ],
    host: {
        "data-slot": "segmented-control-item",
        "[attr.data-active]": "item.state().checked ? '' : null",
        "[class]": "classes()",
    },
})
export class SegmentedControlItem {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly item = inject(SegmentedControlItemPrimitive);
    protected readonly classes = computed(() =>
        cn(
            foundation.hover(),
            foundation.current(),
            foundation.focusInset(),
            foundation.disabled(),
            INNER_RADIUS,
            `
            current:bg-transparent
            inline-flex flex-1 cursor-pointer items-center justify-center
            gap-2 whitespace-nowrap px-3 text-sm text-palette-accent/85
            select-none transition-colors duration-150
            [&_svg:not([class*='size-'])]:size-icon
            `,
            this.userClass(),
        ),
    );
}

/** ItemText — the segment's label, truncated. */
@Directive({
    selector: "[fuiSegmentedControlItemText]",
    hostDirectives: [SegmentedControlItemTextPrimitive],
    host: {
        "data-slot": "segmented-control-item-text",
        "[class]": "classes()",
    },
})
export class SegmentedControlItemText {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn("truncate", this.userClass()),
    );
}

/** Segmented Control's directives and component, for a component's `imports`. */
export const SEGMENTED_CONTROL = [
    SegmentedControlRoot,
    SegmentedControlItem,
    SegmentedControlItemText,
] as const;
