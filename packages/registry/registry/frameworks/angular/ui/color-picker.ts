import { Component, computed, Directive, input } from "@angular/core";
import {
    ColorPickerEyeDropperTrigger as ColorPickerEyeDropperTriggerPrimitive,
    ColorPickerFormatSelect as ColorPickerFormatSelectPrimitive,
    ColorPickerRoot as ColorPickerRootPrimitive,
} from "@fragiola/primitives-angular/color-picker";
import { LucidePipette } from "@lucide/angular";
import { clickable } from "#/atoms/clickable";
import { color } from "#/families/color";
import { field } from "#/families/field";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";
import { COLOR_AREA } from "#/ui/color-area";
import { COLOR_FIELD } from "#/ui/color-field";
import { COLOR_SLIDER } from "#/ui/color-slider";
import { ColorSwatch } from "#/ui/color-swatch";
import {
    COLOR_SWATCH_PICKER,
    type ColorSwatchPickerEntry,
} from "#/ui/color-swatch-picker";
import { FieldRow } from "#/ui/field";

// ColorPicker — one colour edited by several controls at once, in Angular
// (React's: ui/color-picker.tsx, spec/color-picker.md): a Root that holds
// the colour and shares it with the Color Area, Wheel, Slider, Field, Swatch
// and Swatch Picker placed inside it. A control with neither `value` nor
// `defaultValue` binds to the picker: it shows the picker's colour and every
// change it makes sets it, so the parts stay in sync by pointer and
// keyboard. `format` (hex, rgb, hsl, hsb) is the picker's state for the
// channel fields you show; `name` submits the colour as hex.
//
// It adds no family: the controls inside are the `color` family's.
//   Root                the picker's group, a column of its controls
//   FormatSelect        the consumer's native `<select>` of the format, its
//                       options yours: a control box (`field.row` with the
//                       `field-control` marker)
//   EyeDropperTrigger   an outline square Clickable with a pipette; it
//                       renders only where the browser has the EyeDropper
//                       API (Chromium); name it
//
//   <div fuiColorPickerRoot [(value)]="color" [(format)]="format" name="theme">
//     <div fuiColorWheelTemplateSimple></div>
//     <select fuiColorPickerFormatSelect aria-label="Format">
//       <option value="hex">Hex</option> …
//     </select>
//     <span fuiColorPickerEyeDropperTrigger aria-label="Pick a color from the screen"></span>
//   </div>
//
//   <div fuiColorPickerTemplateSimple defaultValue="#2563eb" [swatches]="swatches"></div>
//
// The primitive's EyeDropperTrigger is structural (it renders its button
// only where the API exists), so the part is a component whose host is
// `contents` and whose template holds that button; its name and content
// are the consumer's. Template.Simple is the Root on the consumer's element
// (every Root input, `class`) with the common controls (ColorPickerControls,
// React's `colorPickerParts.Controls`), which the popover's template shows
// in its popup too.

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

const ROOT_INPUTS = [
    "value",
    "defaultValue",
    "format",
    "defaultFormat",
    "disabled",
    "name",
];
const ROOT_OUTPUTS = [
    "valueChange",
    "valueChangeDetails",
    "valueCommit",
    "formatChange",
    "formatChangeDetails",
];

/** The group's look, the consumer's `class` merged with it (Root's and Template.Simple's). */
@Directive()
abstract class ColorPickerRootLook {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn("group/color-picker flex flex-col gap-3", this.userClass()),
    );
}

/** Root — the picker's group; `[(value)]`, `[(format)]`, `disabled`, `name`. */
@Directive({
    selector: "[fuiColorPickerRoot]",
    hostDirectives: [
        {
            directive: ColorPickerRootPrimitive,
            inputs: ROOT_INPUTS,
            outputs: ROOT_OUTPUTS,
        },
    ],
    host: { "data-slot": "color-picker", "[class]": "classes()" },
})
export class ColorPickerRoot extends ColorPickerRootLook {}

/** FormatSelect — the consumer's `<select>` of the format, a control box. */
@Directive({
    selector: "[fuiColorPickerFormatSelect]",
    hostDirectives: [ColorPickerFormatSelectPrimitive],
    host: { "data-slot": "color-picker-format-select", "[class]": "classes()" },
})
export class ColorPickerFormatSelect {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn(
            field.row(),
            foundation.disabled(),
            "field-control min-h-control w-auto shrink-0 cursor-pointer px-2",
            this.userClass(),
        ),
    );
}

/** EyeDropperTrigger — an outline square button with a pipette (or the consumer's content). */
@Component({
    selector: "[fuiColorPickerEyeDropperTrigger]",
    imports: [ColorPickerEyeDropperTriggerPrimitive, LucidePipette],
    host: {
        class: "contents",
        "[attr.aria-label]": "null",
        "[attr.aria-labelledby]": "null",
    },
    template: `<button *colorPickerEyeDropperTrigger data-slot="color-picker-eye-dropper-trigger" [class]="classes()" [attr.aria-label]="ariaLabel() ?? null" [attr.aria-labelledby]="ariaLabelledby() ?? null"><ng-content><svg lucidePipette></svg></ng-content></button>`,
})
export class ColorPickerEyeDropperTrigger {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    readonly ariaLabel = input<string>(undefined, { alias: "aria-label" });
    readonly ariaLabelledby = input<string>(undefined, {
        alias: "aria-labelledby",
    });
    protected readonly classes = computed(() =>
        cn(
            clickable({ variant: "outline", shape: "square" }),
            foundation.disabled(),
            "shrink-0",
            this.userClass(),
        ),
    );
}

/**
 * The common picker's controls, bound to the picker around them: the area
 * (saturation and brightness), a hue and an alpha slider, the colour's
 * swatch beside its hex field, and the swatches when there are any. The
 * popover's template shows the same controls in its popup. Its host is
 * `contents` (React's fragment).
 */
@Component({
    selector: "[fuiColorPickerControls]",
    imports: [
        COLOR_AREA,
        COLOR_SLIDER,
        COLOR_FIELD,
        COLOR_SWATCH_PICKER,
        ColorSwatch,
        FieldRow,
    ],
    host: { class: "contents" },
    template: `<div fuiColorAreaTemplateSimple></div><div fuiColorSliderRoot channel="hue" colorSpace="hsb"><div fuiColorSliderTrack><div fuiColorSliderThumb aria-label="Hue"></div></div></div><div fuiColorSliderRoot channel="alpha"><div fuiColorSliderTrack><div fuiColorSliderThumb aria-label="Alpha"></div></div></div><div [class]="valueClass"><div fuiColorSwatch [class]="swatchClass"></div><div fuiFieldRow><div fuiColorFieldRoot><input fuiColorFieldInput aria-label="Hex color" /></div></div></div>@if (swatches(); as colors) {@if (colors.length > 0) {<div fuiColorSwatchPickerTemplateSimple aria-label="Swatches" [colors]="colors"></div>}}`,
})
export class ColorPickerControls {
    readonly swatches = input<readonly ColorSwatchPickerEntry[]>();
    protected readonly valueClass = color.pickerValue();
    protected readonly swatchClass = color.pickerSwatch();
}

/**
 * Template.Simple — the common picker: an area, a hue and an alpha slider,
 * the colour's swatch and hex field, and an option per colour of
 * `swatches`.
 */
@Component({
    selector: "[fuiColorPickerTemplateSimple]",
    imports: [ColorPickerControls],
    hostDirectives: [
        {
            directive: ColorPickerRootPrimitive,
            inputs: ROOT_INPUTS,
            outputs: ROOT_OUTPUTS,
        },
    ],
    host: { "data-slot": "color-picker", "[class]": "classes()" },
    template: `<div fuiColorPickerControls [swatches]="swatches()"></div>`,
})
export class ColorPickerTemplateSimple extends ColorPickerRootLook {
    readonly swatches = input<readonly ColorSwatchPickerEntry[]>();
}

/** ColorPicker's directives and components, for a component's `imports`. */
export const COLOR_PICKER = [
    ColorPickerRoot,
    ColorPickerFormatSelect,
    ColorPickerEyeDropperTrigger,
    ColorPickerTemplateSimple,
] as const;

/** What the popover's template builds on. */
export const COLOR_PICKER_PARTS = [ColorPickerControls] as const;
