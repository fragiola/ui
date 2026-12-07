import { Component, computed, Directive, input } from "@angular/core";
import {
    NumberFieldDecrement as NumberFieldDecrementPrimitive,
    NumberFieldGroup as NumberFieldGroupPrimitive,
    NumberFieldIncrement as NumberFieldIncrementPrimitive,
    NumberFieldInput as NumberFieldInputPrimitive,
    NumberFieldRoot as NumberFieldRootPrimitive,
    NumberFieldScrubAreaCursor as NumberFieldScrubAreaCursorPrimitive,
    NumberFieldScrubArea as NumberFieldScrubAreaPrimitive,
} from "@fragiola/primitives-angular/number-field";
import {
    LucideChevronsLeftRight,
    LucideMinus,
    LucidePlus,
} from "@lucide/angular";
import { field } from "#/families/field";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";

// NumberField — a number typed, stepped or scrubbed, in Angular (React's:
// ui/number-field.tsx, which lists the keys). Fragiola Primitives'
// NumberField provides the behaviour; the box is the Group (`field.row`),
// the control only its middle, the steppers field addons on either side.
// Each part is a directive (or, when it renders an icon, a component) on
// the consumer's own element:
//
//   <div fuiNumberFieldRoot [(value)]="seats" [min]="1" [max]="50">
//     <span fuiNumberFieldScrubArea>
//       <label fuiFieldLabel>Seats</label>
//       <span fuiNumberFieldScrubAreaCursor></span>   rendered while scrubbing
//     </span>
//     <div fuiNumberFieldGroup>
//       <button fuiNumberFieldDecrement></button>      a minus unless given content
//       <div fuiFieldBody><input fuiNumberFieldInput /></div>
//       <button fuiNumberFieldIncrement></button>      a plus unless given content
//     </div>
//   </div>
//
// The steppers are named "Decrease" and "Increase" unless an `aria-label`
// is given.

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

type Side = "inline-start" | "inline-end";

/** A part's own classes, merged with the consumer's `class`. */
@Directive()
abstract class NumberFieldPart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected abstract readonly own: ClassValue;
    protected readonly classes = computed(() => cn(this.own, this.userClass()));
}

/** Root — the column of label, box and description; `[(value)]` (a number, or `null` when empty). */
@Directive({
    selector: "[fuiNumberFieldRoot]",
    hostDirectives: [
        {
            directive: NumberFieldRootPrimitive,
            inputs: [
                "value",
                "defaultValue",
                "min",
                "max",
                "step",
                "smallStep",
                "largeStep",
                "snapOnStep",
                "clampOnBlur",
                "format",
                "locale",
                "allowWheelScrub",
                "required",
                "readOnly",
                "disabled",
                "name",
                "id",
            ],
            outputs: ["valueChange", "valueChangeDetails", "valueCommitted"],
        },
    ],
    host: { "data-slot": "number-field", "[class]": "classes()" },
})
export class NumberFieldRoot extends NumberFieldPart {
    protected readonly own = "flex w-full flex-col gap-2";
}

/** Group — the box, `field.row` (the stroke, the radius, the ring), around the steppers and the input. */
@Directive({
    selector: "[fuiNumberFieldGroup]",
    hostDirectives: [NumberFieldGroupPrimitive],
    host: { "data-slot": "number-field-group", "[class]": "classes()" },
})
export class NumberFieldGroup extends NumberFieldPart {
    protected readonly own = cn(field.row(), "flex-nowrap");
}

/** Input — the bare control (`field.control`), its numbers tabular. */
@Directive({
    selector: "[fuiNumberFieldInput]",
    hostDirectives: [NumberFieldInputPrimitive],
    host: { "data-slot": "number-field-input", "[class]": "classes()" },
})
export class NumberFieldInput extends NumberFieldPart {
    protected readonly own = cn(field.control(), "tabular-nums");
}

/** A stepper: a field addon (`field.addon`), the `soft` adornment, as a button. */
const STEPPER = cn(
    field.addon(),
    foundation.focusInset(),
    foundation.disabled(),
    "cursor-pointer px-2.5 text-palette-accent transition-colors duration-150 hover:text-palette-contrast",
);

/** Decrement — on the inline-start side by default; held, it repeats. A minus unless given content. */
@Component({
    selector: "[fuiNumberFieldDecrement]",
    imports: [LucideMinus],
    hostDirectives: [NumberFieldDecrementPrimitive],
    host: {
        "data-slot": "number-field-decrement",
        "[attr.data-side]": "side()",
        "[attr.aria-label]": "ariaLabel()",
        "[class]": "classes()",
    },
    template: `<ng-content><svg lucideMinus></svg></ng-content>`,
})
export class NumberFieldDecrement extends NumberFieldPart {
    readonly side = input<Side>("inline-start");
    readonly ariaLabel = input("Decrease", { alias: "aria-label" });
    protected readonly own = STEPPER;
}

/** Increment — on the inline-end side by default; held, it repeats. A plus unless given content. */
@Component({
    selector: "[fuiNumberFieldIncrement]",
    imports: [LucidePlus],
    hostDirectives: [NumberFieldIncrementPrimitive],
    host: {
        "data-slot": "number-field-increment",
        "[attr.data-side]": "side()",
        "[attr.aria-label]": "ariaLabel()",
        "[class]": "classes()",
    },
    template: `<ng-content><svg lucidePlus></svg></ng-content>`,
})
export class NumberFieldIncrement extends NumberFieldPart {
    readonly side = input<Side>("inline-end");
    readonly ariaLabel = input("Increase", { alias: "aria-label" });
    protected readonly own = STEPPER;
}

/** ScrubArea — a label-sized area that changes the value while dragged sideways. */
@Directive({
    selector: "[fuiNumberFieldScrubArea]",
    hostDirectives: [
        {
            directive: NumberFieldScrubAreaPrimitive,
            inputs: ["direction", "pixelSensitivity"],
        },
    ],
    host: { "data-slot": "number-field-scrub-area", "[class]": "classes()" },
})
export class NumberFieldScrubArea extends NumberFieldPart {
    protected readonly own =
        "inline-flex w-fit cursor-ew-resize items-center gap-1 select-none";
}

/**
 * ScrubAreaCursor — the cursor drawn while scrubbing (the primitive hides
 * the pointer); a sideways chevron unless given content. Fragiola
 * Primitives' cursor is structural (rendered only while a scrub runs, moved
 * to the document's body), so this part is a component on the consumer's
 * element (`<span fuiNumberFieldScrubAreaCursor>`, its box left out)
 * whose template holds the span React renders.
 */
@Component({
    selector: "[fuiNumberFieldScrubAreaCursor]",
    imports: [NumberFieldScrubAreaCursorPrimitive, LucideChevronsLeftRight],
    host: { class: "contents" },
    template: `<span *numberFieldScrubAreaCursor data-slot="number-field-scrub-area-cursor" [class]="classes()"><ng-content><svg lucideChevronsLeftRight></svg></ng-content></span>`,
})
export class NumberFieldScrubAreaCursor extends NumberFieldPart {
    protected readonly own =
        "text-palette-contrast drop-shadow-sm [&_svg:not([class*='size-'])]:size-icon";
}

/** NumberField's directives and components, for a component's `imports`. */
export const NUMBER_FIELD = [
    NumberFieldRoot,
    NumberFieldGroup,
    NumberFieldInput,
    NumberFieldDecrement,
    NumberFieldIncrement,
    NumberFieldScrubArea,
    NumberFieldScrubAreaCursor,
] as const;
