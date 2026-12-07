import { computed, Directive, input } from "@angular/core";
import { AspectRatio as AspectRatioPrimitive } from "@fragiola/primitives-angular/aspect-ratio";
import { cn } from "#/lib/cn";

// Aspect Ratio — keeps its content at a width-to-height ratio, in Angular
// (React's: ui/aspect-ratio.tsx). `ratio` is the width over the height
// (`16 / 9`; `1` by default), forwarded to Fragiola Primitives' AspectRatio,
// which sets `aspect-ratio` and `min-height: 0`. Primitives-backed, with no
// direction, state or behaviour. It draws nothing and clips its content, so
// a `rounded-*` on it rounds the image inside.
//
//   <div fuiAspectRatio [ratio]="16 / 9"><img class="size-full object-cover" /></div>

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

@Directive({
    selector: "[fuiAspectRatio]",
    hostDirectives: [{ directive: AspectRatioPrimitive, inputs: ["ratio"] }],
    host: { "data-slot": "aspect-ratio", "[class]": "classes()" },
})
export class AspectRatio {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn("relative overflow-hidden", this.userClass()),
    );
}
