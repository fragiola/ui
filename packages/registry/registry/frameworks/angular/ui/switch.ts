import { computed, Directive, input } from "@angular/core";
import {
    SwitchRoot as SwitchRootPrimitive,
    SwitchThumb as SwitchThumbPrimitive,
} from "@fragiola/primitives-angular/switch";
import { choice } from "#/families/choice";
import { cn } from "#/lib/cn";

// Switch — a toggle, in Angular (React's: ui/switch.tsx). The choice
// family's `track` (the body: `rail` when off, `ring` when on, the same two
// colours as a slider) and `thumb` (the knob, which follows the track's
// shape, so a flat track slides a square thumb). Fragiola Primitives'
// Switch provides the behaviour.
//
//   <button fuiSwitchRoot id="alerts" [(checked)]="alerts">
//     <span fuiSwitchThumb></span>
//   </button>

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** A part's own classes, merged with the consumer's `class`. */
@Directive()
abstract class SwitchPart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected abstract readonly own: ClassValue;
    protected readonly classes = computed(() => cn(this.own, this.userClass()));
}

/** Root — the track: `[(checked)]`, `disabled`, `readOnly`, `name`, `value`. */
@Directive({
    selector: "[fuiSwitchRoot]",
    hostDirectives: [
        {
            directive: SwitchRootPrimitive,
            inputs: [
                "checked",
                "defaultChecked",
                "disabled",
                "required",
                "readOnly",
                "name",
                "value",
                "uncheckedValue",
                "id",
            ],
            outputs: ["checkedChange", "checkedChangeDetails"],
        },
    ],
    host: { "data-slot": "switch", "[class]": "classes()" },
})
export class SwitchRoot extends SwitchPart {
    protected readonly own = choice.track();
}

/** Thumb — the knob that slides along the track. */
@Directive({
    selector: "[fuiSwitchThumb]",
    hostDirectives: [SwitchThumbPrimitive],
    host: { "data-slot": "switch-thumb", "[class]": "classes()" },
})
export class SwitchThumb extends SwitchPart {
    protected readonly own = choice.thumb();
}

/** Switch's directives, for a component's `imports`. */
export const SWITCH = [SwitchRoot, SwitchThumb] as const;
