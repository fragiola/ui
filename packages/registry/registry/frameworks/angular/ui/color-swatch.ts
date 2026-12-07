import { computed, Directive, input } from "@angular/core";
import { ColorSwatch as ColorSwatchPrimitive } from "@fragiola/primitives-angular/color-swatch";
import { color } from "#/families/color";
import { cn } from "#/lib/cn";

// ColorSwatch — a colour shown as a tile, in Angular (React's:
// ui/color-swatch.tsx, spec/color-swatch.md), its transparency over a
// checkerboard. An image to assistive technologies (`role="img"`): name it
// (`aria-label="Ocean"`, or `[aria-label]="name"`), else its name is the
// colour's CSS text. Inside a ColorPicker, a swatch without a `color` shows
// the picker's colour; inside a ColorSwatchPicker item it is the option.
//
// The look is the `color` family's `swatch`: the primitive's
// `--color-swatch-color` (the colour, never a palette role) over the
// checkerboard, with the edge's hairline. One part, no namespace: resize it
// with a class (`size-6`, `size-full`).
//
//   <div fuiColorSwatch color="#2563eb" aria-label="Ocean" class="size-12"></div>

export type { Color } from "@fragiola/primitives-angular/color-swatch";

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

@Directive({
    selector: "[fuiColorSwatch]",
    hostDirectives: [
        {
            directive: ColorSwatchPrimitive,
            inputs: ["color", "aria-label", "aria-labelledby"],
        },
    ],
    host: { "data-slot": "color-swatch", "[class]": "classes()" },
})
export class ColorSwatch {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn(color.swatch(), this.userClass()),
    );
}
