import { computed, Directive, input } from "@angular/core";
import {
    ProgressIndicator as ProgressIndicatorPrimitive,
    ProgressLabel as ProgressLabelPrimitive,
    ProgressRoot as ProgressRootPrimitive,
    ProgressTrack as ProgressTrackPrimitive,
    ProgressValue as ProgressValuePrimitive,
} from "@fragiola/primitives-angular/progress";
import { field } from "#/families/field";
import { track } from "#/families/track";
import { cn } from "#/lib/cn";

// Progress — the rail without the interaction, in Angular (React's:
// ui/progress.tsx). The same `track` family as slider: `track.rail` for the
// rail, `track.fill` for the indicator. Tone is a palette class from outside
// (`class="palette-orange"`), never a prop. Fragiola Primitives' Progress
// gives the ARIA (`progressbar`, `aria-valuenow`, "unknown" when the value is
// `null`) and the fill's geometry, inline and logical, so it fills from the
// inline start and inverts under RTL. The indeterminate animation stops under
// `prefers-reduced-motion`.
//
//   <div fuiProgressRoot [value]="80">
//     <label fuiProgressLabel>Upload</label>
//     <span fuiProgressValue></span>           the formatted value, written by the primitive
//     <div fuiProgressTrack><div fuiProgressIndicator></div></div>
//   </div>

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** Text.Label's own classes (atoms/text): the label is Text.Label in React. */
const TEXT_LABEL = "text-palette-accent text-sm font-medium block";

/** A part's own classes, merged with the consumer's `class`. */
@Directive()
abstract class ProgressPart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected abstract readonly own: ClassValue;
    protected readonly classes = computed(() => cn(this.own, this.userClass()));
}

@Directive({
    selector: "[fuiProgressRoot]",
    hostDirectives: [
        {
            directive: ProgressRootPrimitive,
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
    host: { "data-slot": "progress", "[class]": "classes()" },
})
export class ProgressRoot extends ProgressPart {
    protected readonly own = "flex w-full flex-col gap-2";
}

@Directive({
    selector: "[fuiProgressTrack]",
    hostDirectives: [ProgressTrackPrimitive],
    host: { "data-slot": "progress-track", "[class]": "classes()" },
})
export class ProgressTrack extends ProgressPart {
    protected readonly own = cn(track.rail(), "overflow-hidden");
}

/**
 * The fill. `inset-block-0` is pure layout (it spans the rail's height).
 * Determinate, the primitive sets `inset-inline-start: 0` and the inline
 * size; indeterminate, it sets no geometry and the animation drives it.
 */
@Directive({
    selector: "[fuiProgressIndicator]",
    hostDirectives: [ProgressIndicatorPrimitive],
    host: { "data-slot": "progress-indicator", "[class]": "classes()" },
})
export class ProgressIndicator extends ProgressPart {
    protected readonly own = cn(
        track.fill(),
        "inset-block-0",
        "data-[indeterminate]:animate-progress-indeterminate data-[indeterminate]:w-1/3",
        "motion-reduce:data-[indeterminate]:animate-none",
    );
}

@Directive({
    selector: "[fuiProgressValue]",
    hostDirectives: [ProgressValuePrimitive],
    host: { "data-slot": "progress-value", "[class]": "classes()" },
})
export class ProgressValue extends ProgressPart {
    protected readonly own = "text-sm text-palette-accent/85";
}

/** The label: Text.Label's typography under field.label (React's Field.Label and Slider.Label too). */
@Directive({
    selector: "[fuiProgressLabel]",
    hostDirectives: [{ directive: ProgressLabelPrimitive, inputs: ["id"] }],
    host: { "data-slot": "progress-label", "[class]": "classes()" },
})
export class ProgressLabel extends ProgressPart {
    protected readonly own = cn(TEXT_LABEL, field.label());
}

/** Progress's directives, for a component's `imports`. */
export const PROGRESS = [
    ProgressRoot,
    ProgressTrack,
    ProgressIndicator,
    ProgressValue,
    ProgressLabel,
] as const;
