import { computed, Directive, input } from "@angular/core";
import { Separator as SeparatorPrimitive } from "@fragiola/primitives-angular/separator";
import { cn } from "#/lib/cn";

// Separator — a visual divider, in Angular (React's: ui/separator.tsx).
// Fragiola Primitives' Separator gives the ARIA (`role="separator"`,
// `aria-orientation`) and `data-orientation`; the look is `bg-palette-line`
// (a role), sized by the orientation: horizontal `h-px w-full`, vertical
// `h-full w-px`. `<div fuiSeparator orientation="vertical">`.

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

@Directive({
    selector: "[fuiSeparator]",
    hostDirectives: [
        {
            directive: SeparatorPrimitive,
            inputs: ["orientation", "decorative"],
        },
    ],
    host: { "data-slot": "separator", "[class]": "classes()" },
})
export class Separator {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn(
            "shrink-0 bg-palette-line",
            "data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full",
            "data-[orientation=vertical]:h-full data-[orientation=vertical]:w-px",
            this.userClass(),
        ),
    );
}
