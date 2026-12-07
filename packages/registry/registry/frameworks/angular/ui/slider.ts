import { computed, Directive, input } from "@angular/core";
import {
    SliderControl as SliderControlPrimitive,
    SliderIndicator as SliderIndicatorPrimitive,
    SliderLabel as SliderLabelPrimitive,
    SliderRoot as SliderRootPrimitive,
    SliderThumb as SliderThumbPrimitive,
    SliderTrack as SliderTrackPrimitive,
    SliderValue as SliderValuePrimitive,
} from "@fragiola/primitives-angular/slider";
import { field } from "#/families/field";
import { foundation } from "#/families/foundation";
import { track } from "#/families/track";
import { cn } from "#/lib/cn";

// Slider — a field control, in Angular (React's: ui/slider.tsx, the thesis
// test of the control/body rule: no border, no box, no height, no invalid
// state of its own; all of that arrives from `field.row` inside a Field).
// The same `track` family as progress: `track.rail` for the rail,
// `track.fill` for the indicator. Fragiola Primitives' Slider gives the
// behaviour and the fill's geometry, inline and logical, so it fills from
// the inline start and inverts under RTL; vertical is the primitive's
// `data-orientation`, not a style variant.
//
//   <div fuiSliderRoot [(value)]="price" [min]="0" [max]="600">
//     <label fuiSliderLabel>Price</label>
//     <output fuiSliderValue></output>                the formatted value, written by the primitive
//     <div fuiSliderControl>                          `field-control`: the row's focus ring fires on it
//       <div fuiSliderTrack>
//         <div fuiSliderIndicator></div>
//         <div fuiSliderThumb aria-label="Minimum price"></div>
//       </div>
//     </div>
//   </div>
//
// React renders the Label through Text.Label (`render={<Text.Label />}`):
// here the part is the consumer's element, so it carries Text.Label's
// classes itself (TEXT_LABEL, restated from atoms/text).

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** Text.Label's own classes (atoms/text). */
const TEXT_LABEL = "text-palette-accent text-sm font-medium block";

/** A part's own classes, merged with the consumer's `class`. */
@Directive()
abstract class SliderPart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected abstract readonly own: ClassValue;
    protected readonly classes = computed(() => cn(this.own, this.userClass()));
}

/** Root — holds the values (`[(value)]`, a number or one per thumb); disabled like every control. */
@Directive({
    selector: "[fuiSliderRoot]",
    hostDirectives: [
        {
            directive: SliderRootPrimitive,
            inputs: [
                "value",
                "defaultValue",
                "min",
                "max",
                "step",
                "largeStep",
                "minStepsBetweenValues",
                "orientation",
                "disabled",
                "name",
                "format",
                "locale",
            ],
            outputs: ["valueChange", "valueChangeDetails", "valueCommit"],
        },
    ],
    host: { "data-slot": "slider", "[class]": "classes()" },
})
export class SliderRoot extends SliderPart {
    protected readonly own = foundation.disabled();
}

/** Label — Text.Label's typography under field.label; names the slider and its thumbs. */
@Directive({
    selector: "[fuiSliderLabel]",
    hostDirectives: [{ directive: SliderLabelPrimitive, inputs: ["id"] }],
    host: { "data-slot": "slider-label", "[class]": "classes()" },
})
export class SliderLabel extends SliderPart {
    protected readonly own = cn(TEXT_LABEL, field.label());
}

/** Value — the formatted value (`<output>`), written by the primitive. */
@Directive({
    selector: "[fuiSliderValue]",
    hostDirectives: [SliderValuePrimitive],
    host: { "data-slot": "slider-value", "[class]": "classes()" },
})
export class SliderValue extends SliderPart {
    protected readonly own = "text-sm text-palette-accent/85";
}

/**
 * Control — the interactive area. `field-control` is the marker the
 * `field-focus` variant matches (the row's outline fires when it is
 * focused); `touch-none` keeps a drag from panning the page; the cross-axis
 * padding gives the thumb room.
 */
@Directive({
    selector: "[fuiSliderControl]",
    hostDirectives: [SliderControlPrimitive],
    host: { "data-slot": "slider-control", "[class]": "classes()" },
})
export class SliderControl extends SliderPart {
    protected readonly own = cn(
        "field-control relative flex w-full touch-none items-center py-2.5 outline-none",
        "data-[orientation=vertical]:h-full data-[orientation=vertical]:w-fit data-[orientation=vertical]:flex-col data-[orientation=vertical]:px-2.5 data-[orientation=vertical]:py-2.5",
    );
}

@Directive({
    selector: "[fuiSliderTrack]",
    hostDirectives: [SliderTrackPrimitive],
    host: { "data-slot": "slider-track", "[class]": "classes()" },
})
export class SliderTrack extends SliderPart {
    protected readonly own = track.rail();
}

/** Indicator — the fill; the primitive sets its position and size inline. */
@Directive({
    selector: "[fuiSliderIndicator]",
    hostDirectives: [SliderIndicatorPrimitive],
    host: { "data-slot": "slider-indicator", "[class]": "classes()" },
})
export class SliderIndicator extends SliderPart {
    protected readonly own = track.fill();
}

/**
 * Thumb — the foundation's `knob` ringed in `ring`, the fill's colour, so it
 * reads as the tip of the fill on any palette. The primitive positions it
 * absolutely and sets the translate inline.
 */
@Directive({
    selector: "[fuiSliderThumb]",
    hostDirectives: [
        {
            directive: SliderThumbPrimitive,
            inputs: ["index", "getAriaValueText", "disabled", "id"],
        },
    ],
    host: { "data-slot": "slider-thumb", "[class]": "classes()" },
})
export class SliderThumb extends SliderPart {
    protected readonly own = cn(
        foundation.knob(),
        foundation.focusNested(),
        "absolute block size-4 rounded-full border-2 border-palette-ring",
        "transition-transform duration-150 data-[dragging]:scale-110",
    );
}

/** Slider's directives, for a component's `imports`. */
export const SLIDER = [
    SliderRoot,
    SliderLabel,
    SliderValue,
    SliderControl,
    SliderTrack,
    SliderIndicator,
    SliderThumb,
] as const;
