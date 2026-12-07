import { Component, computed, Directive, inject, input } from "@angular/core";
import type { ColorChannel } from "@fragiola/primitives-angular/color-slider";
import {
    ColorSliderLabel as ColorSliderLabelPrimitive,
    ColorSliderOutput as ColorSliderOutputPrimitive,
    ColorSliderRoot as ColorSliderRootPrimitive,
    ColorSliderThumb as ColorSliderThumbPrimitive,
    ColorSliderTrack as ColorSliderTrackPrimitive,
} from "@fragiola/primitives-angular/color-slider";
import { color } from "#/families/color";
import { field } from "#/families/field";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";

// ColorSlider — one channel of a colour (hue, alpha, a red or a lightness)
// on a track drawn in that channel's gradient, in Angular (React's:
// ui/color-slider.tsx, spec/color-slider.md): the thumb is an APG slider
// over the channel's range, a press on the track moves it there and drags
// it, RTL runs it from the right. Inside a ColorPicker, a slider without a
// value of its own binds to the picker's colour.
//
// The look is the `color` family's:
//   Root    the group: the label and the value on one line, the track
//           under them (a column when vertical)
//   Label   the field's label type; it names the group and the thumb
//   Output  the channel's text (`120°`, `50%`), secondary
//   Track   the primitive's gradient (the colour being picked, never a
//           palette role), over the checkerboard for the alpha channel
//   Thumb   the knob with the colour inside, `focus` (it is the slider)
//
//   <div fuiColorSliderRoot channel="red" [(value)]="color">
//     <label fuiColorSliderLabel>Red</label>
//     <output fuiColorSliderOutput></output>      the channel's text, written by the primitive
//     <div fuiColorSliderTrack><div fuiColorSliderThumb></div></div>
//   </div>
//
//   <div fuiColorSliderTemplateSimple channel="hue" [(value)]="color"></div>
//
// React renders Label through Text.Label (`render={<Text.Label />}`): here
// the label is the consumer's element, so it carries Text.Label's classes
// itself (TEXT_LABEL, restated from atoms/text). Template.Simple is the Root
// on the consumer's element (every Root input, `class`) with the label
// (`label`, default the channel's name), the value, the track and the thumb.

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** Text.Label's own classes (atoms/text). */
const TEXT_LABEL = "text-palette-accent text-sm font-medium block";

/** A part's own classes, merged with the consumer's `class`. */
@Directive()
abstract class ColorSliderPart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected abstract readonly own: ClassValue;
    protected readonly classes = computed(() => cn(this.own, this.userClass()));
}

const ROOT_INPUTS = [
    "value",
    "defaultValue",
    "channel",
    "colorSpace",
    "orientation",
    "disabled",
    "name",
    "locale",
];
const ROOT_OUTPUTS = ["valueChange", "valueChangeDetails", "valueCommit"];

/** Root — the group; `channel`, `[(value)]`, `colorSpace`, `orientation`, `disabled`, `name`. */
@Directive({
    selector: "[fuiColorSliderRoot]",
    hostDirectives: [
        {
            directive: ColorSliderRootPrimitive,
            inputs: ROOT_INPUTS,
            outputs: ROOT_OUTPUTS,
        },
    ],
    host: { "data-slot": "color-slider", "[class]": "classes()" },
})
export class ColorSliderRoot extends ColorSliderPart {
    protected readonly own = color.slider();
}

/** Label — Text.Label's typography under field.label; it names the group and the thumb. */
@Directive({
    selector: "[fuiColorSliderLabel]",
    hostDirectives: [{ directive: ColorSliderLabelPrimitive, inputs: ["id"] }],
    host: { "data-slot": "color-slider-label", "[class]": "classes()" },
})
export class ColorSliderLabel extends ColorSliderPart {
    protected readonly own = cn(TEXT_LABEL, field.label());
}

/** Output — the consumer's `<output>`, the channel's text, secondary. */
@Directive({
    selector: "[fuiColorSliderOutput]",
    hostDirectives: [ColorSliderOutputPrimitive],
    host: { "data-slot": "color-slider-output", "[class]": "classes()" },
})
export class ColorSliderOutput extends ColorSliderPart {
    protected readonly own = cn(
        foundation.secondary(),
        "justify-self-end text-sm tabular-nums",
    );
}

/** Track — the channel's gradient, the interactive area. */
@Directive({
    selector: "[fuiColorSliderTrack]",
    hostDirectives: [ColorSliderTrackPrimitive],
    host: { "data-slot": "color-slider-track", "[class]": "classes()" },
})
export class ColorSliderTrack extends ColorSliderPart {
    protected readonly own = color.sliderTrack();
}

/** Thumb — the knob, the slider itself. */
@Directive({
    selector: "[fuiColorSliderThumb]",
    hostDirectives: [{ directive: ColorSliderThumbPrimitive, inputs: ["id"] }],
    host: { "data-slot": "color-slider-thumb", "[class]": "classes()" },
})
export class ColorSliderThumb extends ColorSliderPart {
    protected readonly own = color.sliderThumb();
}

/** A channel's name, for the template's label (English, as its copy). */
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
 * Template.Simple — the common slider: its label (`label`, default the
 * channel's name), the channel's value, the track and the thumb.
 */
@Component({
    selector: "[fuiColorSliderTemplateSimple]",
    imports: [
        ColorSliderLabel,
        ColorSliderOutput,
        ColorSliderTrack,
        ColorSliderThumb,
    ],
    hostDirectives: [
        {
            directive: ColorSliderRootPrimitive,
            inputs: ROOT_INPUTS,
            outputs: ROOT_OUTPUTS,
        },
    ],
    host: { "data-slot": "color-slider", "[class]": "classes()" },
    template: `<label fuiColorSliderLabel>{{ text() }}</label><output fuiColorSliderOutput></output><div fuiColorSliderTrack><div fuiColorSliderThumb></div></div>`,
})
export class ColorSliderTemplateSimple extends ColorSliderPart {
    protected readonly own = color.slider();
    readonly label = input<string>();
    readonly #root = inject(ColorSliderRootPrimitive);
    protected readonly text = computed(
        () => this.label() ?? CHANNEL_NAMES[this.#root.channel()],
    );
}

/** ColorSlider's directives and components, for a component's `imports`. */
export const COLOR_SLIDER = [
    ColorSliderRoot,
    ColorSliderLabel,
    ColorSliderOutput,
    ColorSliderTrack,
    ColorSliderThumb,
    ColorSliderTemplateSimple,
] as const;
