import {
    booleanAttribute,
    Component,
    computed,
    Directive,
    input,
    output,
} from "@angular/core";
import type {
    Color,
    ColorChannel,
    ColorSpace,
    ValueChangeEvent,
} from "@fragiola/primitives-angular/color-area";
import {
    ColorAreaInput as ColorAreaInputPrimitive,
    ColorAreaRoot as ColorAreaRootPrimitive,
    ColorAreaThumb as ColorAreaThumbPrimitive,
} from "@fragiola/primitives-angular/color-area";
import { color } from "#/families/color";
import { cn } from "#/lib/cn";

// ColorArea — two channels of a colour at once (saturation and brightness by
// default) on a 2D area, in Angular (React's: ui/color-area.tsx,
// spec/color-area.md): two APG sliders, one hidden range input per axis
// inside the thumb. A press moves the thumb there and drags it; the arrows
// move both axes from either input, the focus following the axis a key
// moved; RTL runs x from the right. Inside a ColorPicker, an area without a
// value of its own binds to the picker's colour.
//
// The look is the `color` family's:
//   Root   the area: the primitive's background layers (the colour being
//          picked, never a palette role) with the edge's hairline; name it
//          (`aria-label`, the area is a `group`)
//   Thumb  the knob with the colour inside, `focusNested`
//   Input  one per axis, visually hidden by the primitive; name each one
//
//   <div fuiColorAreaRoot aria-label="Red and green" xChannel="red" yChannel="green" [(value)]="color">
//     <div fuiColorAreaThumb>
//       <input fuiColorAreaInput axis="x" aria-label="Red" />
//       <input fuiColorAreaInput axis="y" aria-label="Green" />
//     </div>
//   </div>
//
//   <div fuiColorAreaTemplateSimple aria-label="Highlight color" [(value)]="color"></div>
//
// Template.Simple renders the area itself: its channels default to
// saturation and brightness, which an input composed onto the consumer's
// element could not default. Its host is `contents`; `class`, `aria-label`
// and every Root input go to the area.

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** A part's own classes, merged with the consumer's `class`. */
@Directive()
abstract class ColorAreaPart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected abstract readonly own: ClassValue;
    protected readonly classes = computed(() => cn(this.own, this.userClass()));
}

/** Root — the area; `[(value)]`, `xChannel`, `yChannel`, `colorSpace`, `disabled`. */
@Directive({
    selector: "[fuiColorAreaRoot]",
    hostDirectives: [
        {
            directive: ColorAreaRootPrimitive,
            inputs: [
                "value",
                "defaultValue",
                "xChannel",
                "yChannel",
                "colorSpace",
                "disabled",
                "locale",
            ],
            outputs: ["valueChange", "valueChangeDetails", "valueCommit"],
        },
    ],
    host: { "data-slot": "color-area", "[class]": "classes()" },
})
export class ColorAreaRoot extends ColorAreaPart {
    protected readonly own = color.area();
}

/** Thumb — the knob, holding the two Inputs. */
@Directive({
    selector: "[fuiColorAreaThumb]",
    hostDirectives: [ColorAreaThumbPrimitive],
    host: { "data-slot": "color-area-thumb", "[class]": "classes()" },
})
export class ColorAreaThumb extends ColorAreaPart {
    protected readonly own = color.areaThumb();
}

/** Input — the consumer's `<input>` for one axis (`axis="x"`, `axis="y"`). */
@Directive({
    selector: "[fuiColorAreaInput]",
    hostDirectives: [{ directive: ColorAreaInputPrimitive, inputs: ["axis"] }],
    host: { "data-slot": "color-area-input" },
})
export class ColorAreaInput {}

/** A channel's name, for the inputs of the template (English, as its copy). */
const CHANNEL_NAMES: Record<ColorChannel, string> = {
    red: "Red",
    green: "Green",
    blue: "Blue",
    hue: "Hue",
    saturation: "Saturation",
    lightness: "Lightness",
    brightness: "Brightness",
    alpha: "Alpha",
};

/**
 * Template.Simple — the common area: saturation across, brightness up (the
 * hsb square under a hue slider), its thumb and both inputs named after
 * their channels. Name it (`aria-label`, default "Color").
 */
@Component({
    selector: "[fuiColorAreaTemplateSimple]",
    imports: [ColorAreaRoot, ColorAreaThumb, ColorAreaInput],
    host: { class: "contents", "[attr.aria-label]": "null" },
    template: `<div fuiColorAreaRoot [class]="userClass()" [attr.aria-label]="ariaLabel()" [xChannel]="xChannel()" [yChannel]="yChannel()" [value]="value()" [defaultValue]="defaultValue()" [colorSpace]="colorSpace()" [disabled]="disabled()" [locale]="locale()" (valueChange)="valueChange.emit($event)" (valueChangeDetails)="valueChangeDetails.emit($event)" (valueCommit)="valueCommit.emit($event)"><div fuiColorAreaThumb><input fuiColorAreaInput axis="x" [attr.aria-label]="names[xChannel()]" /><input fuiColorAreaInput axis="y" [attr.aria-label]="names[yChannel()]" /></div></div>`,
})
export class ColorAreaTemplateSimple {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    readonly ariaLabel = input("Color", { alias: "aria-label" });
    readonly xChannel = input<ColorChannel>("saturation");
    readonly yChannel = input<ColorChannel>("brightness");
    readonly value = input<string | Color>();
    readonly defaultValue = input<string | Color>();
    readonly colorSpace = input<ColorSpace>();
    readonly disabled = input(false, { transform: booleanAttribute });
    readonly locale = input<string>();
    readonly valueChange = output<Color>();
    readonly valueChangeDetails = output<ValueChangeEvent<Color>>();
    readonly valueCommit = output<Color>();
    protected readonly names = CHANNEL_NAMES;
}

/** ColorArea's directives and components, for a component's `imports`. */
export const COLOR_AREA = [
    ColorAreaRoot,
    ColorAreaThumb,
    ColorAreaInput,
    ColorAreaTemplateSimple,
] as const;
