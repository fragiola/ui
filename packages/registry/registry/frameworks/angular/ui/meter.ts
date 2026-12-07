import { computed, Directive, inject, input } from "@angular/core";
import {
    MeterIndicator as MeterIndicatorPrimitive,
    MeterLabel as MeterLabelPrimitive,
    MeterRoot as MeterRootPrimitive,
    MeterTrack as MeterTrackPrimitive,
    MeterValue as MeterValuePrimitive,
} from "@fragiola/primitives-angular/meter";
import { field } from "#/families/field";
import { track } from "#/families/track";
import { cn } from "#/lib/cn";

// Meter — a value within a known range (a quota, a storage, a score), in
// Angular (React's: ui/meter.tsx). Fragiola Primitives' Meter gives the
// `meter` role with its value, bounds and text (`aria-valuetext`, formatted
// for the locale with `format`). The same `track` family as Progress and
// Slider: `track.rail` for the rail, `track.fill` for the indicator; the
// primitive sizes the fill from the inline start, so it inverts under RTL.
// Tone is a palette class, never a prop.
//
//   <div fuiMeterRoot [value]="62">
//     <span fuiMeterLabel>Storage</span>
//     <span fuiMeterValue></span>             the formatted value, written by the primitive
//     <div fuiMeterTrack><div fuiMeterIndicator></div></div>
//   </div>
//
// A Value with content of its own replaces the formatted value, reading it
// through `exportAs` (React's render function):
// `<span fuiMeterValue #v="fuiMeterValue">{{ v.formattedValue() }} of 10</span>`.

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** A part's own classes, merged with the consumer's `class`. */
@Directive()
abstract class MeterPart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected abstract readonly own: ClassValue;
    protected readonly classes = computed(() => cn(this.own, this.userClass()));
}

@Directive({
    selector: "[fuiMeterRoot]",
    hostDirectives: [
        {
            directive: MeterRootPrimitive,
            inputs: [
                "value",
                "min",
                "max",
                "format",
                "locale",
                "getAriaValueText",
            ],
        },
    ],
    host: { "data-slot": "meter", "[class]": "classes()" },
})
export class MeterRoot extends MeterPart {
    protected readonly own =
        "flex w-full flex-wrap items-center justify-between gap-x-4 gap-y-2";
}

@Directive({
    selector: "[fuiMeterLabel]",
    hostDirectives: [{ directive: MeterLabelPrimitive, inputs: ["id"] }],
    host: { "data-slot": "meter-label", "[class]": "classes()" },
})
export class MeterLabel extends MeterPart {
    protected readonly own = cn(field.label(), "text-sm");
}

@Directive({
    selector: "[fuiMeterValue]",
    exportAs: "fuiMeterValue",
    hostDirectives: [MeterValuePrimitive],
    host: { "data-slot": "meter-value", "[class]": "classes()" },
})
export class MeterValue extends MeterPart {
    protected readonly own = "text-sm tabular-nums text-palette-accent/85";
    readonly #primitive = inject(MeterValuePrimitive);
    /** The value as the Root's `format` writes it. */
    readonly formattedValue = this.#primitive.formattedValue;
    /** The clamped value. */
    readonly value = this.#primitive.value;
}

@Directive({
    selector: "[fuiMeterTrack]",
    hostDirectives: [MeterTrackPrimitive],
    host: { "data-slot": "meter-track", "[class]": "classes()" },
})
export class MeterTrack extends MeterPart {
    protected readonly own = cn(track.rail(), "basis-full overflow-hidden");
}

@Directive({
    selector: "[fuiMeterIndicator]",
    hostDirectives: [MeterIndicatorPrimitive],
    host: { "data-slot": "meter-indicator", "[class]": "classes()" },
})
export class MeterIndicator extends MeterPart {
    protected readonly own = cn(
        track.fill(),
        "inset-y-0 transition-[width] duration-150",
    );
}

/** Meter's directives, for a component's `imports`. */
export const METER = [
    MeterRoot,
    MeterLabel,
    MeterValue,
    MeterTrack,
    MeterIndicator,
] as const;
