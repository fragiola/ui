import { Component, computed, Directive, input } from "@angular/core";
import {
    ColorWheelRoot as ColorWheelRootPrimitive,
    ColorWheelThumb as ColorWheelThumbPrimitive,
    ColorWheelTrack as ColorWheelTrackPrimitive,
} from "@fragiola/primitives-angular/color-wheel";
import { color } from "#/families/color";
import { cn } from "#/lib/cn";

// ColorWheel — a colour's hue on a ring, in Angular (React's:
// ui/color-wheel.tsx, spec/color-wheel.md): the thumb is an APG slider over
// 0–360°, a press on the ring moves it there and drags it, the arrows step
// it (wrapping). `outerRadius` and `innerRadius` (px) size the ring; the
// primitive sizes the box from them. Inside a ColorPicker, a wheel without a
// value of its own binds to the picker's colour.
//
// The look is the `color` family's:
//   Root   the box (`wheel`), its size the primitive's
//   Track  the ring: the primitive's conic gradient of every hue, masked
//          inside the inner radius (physical: a wheel has no direction)
//   Thumb  the knob with the colour inside, `focus` (it is the slider);
//          name it (`aria-label="Hue"`)
//
//   <div fuiColorWheelRoot [(value)]="color" [outerRadius]="64" [innerRadius]="52">
//     <div fuiColorWheelTrack></div>
//     <div fuiColorWheelThumb aria-label="Hue"></div>
//   </div>
//
//   <div fuiColorWheelTemplateSimple aria-label="Theme hue" [(value)]="color"></div>
//
// Template.Simple is the Root on the consumer's element (every Root input,
// `class`) with the ring and its thumb inside; the thumb takes the name. It
// declares the Root's look itself: a forwarded input does not reach through
// a host directive's own host directives.

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** A part's own classes, merged with the consumer's `class`. */
@Directive()
abstract class ColorWheelPart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected abstract readonly own: ClassValue;
    protected readonly classes = computed(() => cn(this.own, this.userClass()));
}

const ROOT_INPUTS = [
    "value",
    "defaultValue",
    "colorSpace",
    "outerRadius",
    "innerRadius",
    "disabled",
    "name",
    "locale",
];
const ROOT_OUTPUTS = ["valueChange", "valueChangeDetails", "valueCommit"];

/** Root — the box; `[(value)]`, `outerRadius`, `innerRadius`, `disabled`, `name`. */
@Directive({
    selector: "[fuiColorWheelRoot]",
    hostDirectives: [
        {
            directive: ColorWheelRootPrimitive,
            inputs: ROOT_INPUTS,
            outputs: ROOT_OUTPUTS,
        },
    ],
    host: { "data-slot": "color-wheel", "[class]": "classes()" },
})
export class ColorWheelRoot extends ColorWheelPart {
    protected readonly own = color.wheel();
}

/** Track — the ring. */
@Directive({
    selector: "[fuiColorWheelTrack]",
    hostDirectives: [ColorWheelTrackPrimitive],
    host: { "data-slot": "color-wheel-track", "[class]": "classes()" },
})
export class ColorWheelTrack extends ColorWheelPart {
    protected readonly own = color.wheelTrack();
}

/** Thumb — the knob, the slider itself. */
@Directive({
    selector: "[fuiColorWheelThumb]",
    hostDirectives: [ColorWheelThumbPrimitive],
    host: { "data-slot": "color-wheel-thumb", "[class]": "classes()" },
})
export class ColorWheelThumb extends ColorWheelPart {
    protected readonly own = color.wheelThumb();
}

/**
 * Template.Simple — the common wheel: the ring and its thumb. The thumb
 * takes the name (`aria-label`, default "Hue", or `aria-labelledby`); every
 * Root input and `class` are the box's.
 */
@Component({
    selector: "[fuiColorWheelTemplateSimple]",
    imports: [ColorWheelTrack, ColorWheelThumb],
    hostDirectives: [
        {
            directive: ColorWheelRootPrimitive,
            inputs: ROOT_INPUTS,
            outputs: ROOT_OUTPUTS,
        },
    ],
    host: {
        "data-slot": "color-wheel",
        "[class]": "classes()",
        "[attr.aria-label]": "null",
        "[attr.aria-labelledby]": "null",
    },
    template: `<div fuiColorWheelTrack></div><div fuiColorWheelThumb [attr.aria-label]="label()" [attr.aria-labelledby]="ariaLabelledby() ?? null"></div>`,
})
export class ColorWheelTemplateSimple extends ColorWheelPart {
    protected readonly own = color.wheel();
    readonly ariaLabel = input<string>(undefined, { alias: "aria-label" });
    readonly ariaLabelledby = input<string>(undefined, {
        alias: "aria-labelledby",
    });
    protected readonly label = computed(() =>
        this.ariaLabelledby() === undefined
            ? (this.ariaLabel() ?? "Hue")
            : (this.ariaLabel() ?? null),
    );
}

/** ColorWheel's directives and components, for a component's `imports`. */
export const COLOR_WHEEL = [
    ColorWheelRoot,
    ColorWheelTrack,
    ColorWheelThumb,
    ColorWheelTemplateSimple,
] as const;
