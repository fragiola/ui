import { computed, Directive, inject, input } from "@angular/core";
import { Toggle as TogglePrimitive } from "@fragiola/primitives-angular/toggle";
import { clickable } from "#/atoms/clickable";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";

// Toggle — a two-state button (the APG's toggle button: `aria-pressed`), in
// Angular (React's: ui/toggle.tsx, which says why the pressed mark is
// `current` and not `checked`). Fragiola Primitives' Toggle provides the
// behaviour; inside a ToggleGroup it joins the group's value.
//
//   <button fuiToggle shape="square" aria-label="Bold" [(pressed)]="bold">
//     <svg lucideBold></svg>
//   </button>
//
// A Clickable (`clickable`: height, radius, focus, the soft hover) whose
// pressed state is the foundation's `current`. Clickable's axes minus
// `solid`: `ghost` (the default), `outline` and `icon`, `size` and `shape`.
// A toggle disabled by its group carries only `data-disabled`, so the
// foundation's `disabled` dims it.

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

@Directive({
    selector: "[fuiToggle]",
    hostDirectives: [
        {
            directive: TogglePrimitive,
            inputs: [
                "pressed",
                "defaultPressed",
                "value",
                "disabled",
                "nativeButton",
            ],
            outputs: ["pressedChange", "pressedChangeDetails"],
        },
    ],
    host: { "data-slot": "toggle", "[class]": "classes()" },
})
export class Toggle {
    readonly variant = input<"ghost" | "outline" | "icon">("ghost");
    readonly size = input<"xs" | "sm" | "md">();
    readonly shape = input<"auto" | "square">();
    readonly userClass = input<ClassValue>("", { alias: "class" });
    private readonly toggle = inject(TogglePrimitive);
    protected readonly classes = computed(() =>
        cn(
            clickable({
                variant: this.variant(),
                size: this.size(),
                shape: this.shape(),
                disabled: this.toggle.disabled() || undefined,
            }),
            foundation.current(),
            foundation.disabled(),
            this.userClass(),
        ),
    );
}
