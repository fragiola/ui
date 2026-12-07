import { computed, Directive, input } from "@angular/core";
import { ToggleGroup as ToggleGroupPrimitive } from "@fragiola/primitives-angular/toggle-group";
import { cn } from "#/lib/cn";

// ToggleGroup — a set of Toggles sharing one value, in Angular (React's:
// ui/toggle-group.tsx): one pressed at most, or several with `multiple`.
// Fragiola Primitives' ToggleGroup provides the behaviour: one tab stop and
// the arrows between the toggles (roving focus, RTL swapping Left and
// Right), `orientation` and `loopFocus`. The group draws nothing: its
// toggles are `fuiToggle`, each with its own Clickable surface, a gap apart.
// The root is the root directly (not a namespace), like RadioGroup.
//
//   <div fuiToggleGroup aria-label="Alignment" [(value)]="align">
//     <button fuiToggle value="left" shape="square" aria-label="Align left">…</button>
//   </div>

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

@Directive({
    selector: "[fuiToggleGroup]",
    hostDirectives: [
        {
            directive: ToggleGroupPrimitive,
            inputs: [
                "value",
                "defaultValue",
                "multiple",
                "disabled",
                "orientation",
                "loopFocus",
            ],
            outputs: ["valueChange", "valueChangeDetails"],
        },
    ],
    host: { "data-slot": "toggle-group", "[class]": "classes()" },
})
export class ToggleGroup {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn(
            "inline-flex w-fit items-center gap-1 data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch",
            this.userClass(),
        ),
    );
}
