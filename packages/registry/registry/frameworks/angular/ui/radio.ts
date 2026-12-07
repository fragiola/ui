import { Component, computed, Directive, input } from "@angular/core";
import {
    RadioIndicator as RadioIndicatorPrimitive,
    RadioRoot as RadioRootPrimitive,
} from "@fragiola/primitives-angular/radio";
import { RadioGroup as RadioGroupPrimitive } from "@fragiola/primitives-angular/radio-group";
import { choice } from "#/families/choice";
import { cn } from "#/lib/cn";

// Radio — a checkable circle, in Angular (React's: ui/radio.tsx). The choice
// family's `mark` (the checkbox's box made an intrinsic circle,
// `rounded-full`) and `indicator` (a dot in the mark's text colour instead
// of a check); Fragiola Primitives' Radio and RadioGroup provide the
// behaviour. RadioGroup is the root directly, not a namespace.
//
//   <div fuiRadioGroup [(value)]="digest">          a column holding the shared state
//     <button fuiRadioRoot value="daily" id="daily">
//       <span fuiRadioIndicator></span>             the dot, only while checked
//     </button>
//   </div>
//
// The primitive's Indicator is structural, so the Indicator is a component
// whose host is `contents` and whose template holds the element React
// renders, with its dot.

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** A part's own classes, merged with the consumer's `class`. */
@Directive()
abstract class RadioPart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected abstract readonly own: ClassValue;
    protected readonly classes = computed(() => cn(this.own, this.userClass()));
}

/** RadioGroup — a column holding the shared state: `[(value)]` (the checked value), `disabled`, `name`. */
@Directive({
    selector: "[fuiRadioGroup]",
    hostDirectives: [
        {
            directive: RadioGroupPrimitive,
            inputs: [
                "value",
                "defaultValue",
                "disabled",
                "required",
                "name",
                "orientation",
                "loopFocus",
            ],
            outputs: ["valueChange", "valueChangeDetails"],
        },
    ],
    host: { "data-slot": "radio-group", "[class]": "classes()" },
})
export class RadioGroup extends RadioPart {
    protected readonly own = "flex flex-col gap-2";
}

/** Root — the circle: `value` (required) and `disabled`. */
@Directive({
    selector: "[fuiRadioRoot]",
    hostDirectives: [
        {
            directive: RadioRootPrimitive,
            inputs: ["value", "disabled", "id"],
        },
    ],
    host: { "data-slot": "radio", "[class]": "classes()" },
})
export class RadioRoot extends RadioPart {
    protected readonly own = cn(choice.mark(), "rounded-full");
}

/** Indicator — a dot in the mark's text colour, rendered only while checked. */
@Component({
    selector: "[fuiRadioIndicator]",
    imports: [RadioIndicatorPrimitive],
    host: { class: "contents" },
    template: `<span *radioIndicator data-slot="radio-indicator" [class]="classes()"><span [class]="dot"></span></span>`,
})
export class RadioIndicator extends RadioPart {
    protected readonly own = cn(choice.indicator(), "size-full");
    protected readonly dot = "size-1.5 rounded-full bg-current";
}

/** Radio's directives and components, for a component's `imports`. */
export const RADIO = [RadioRoot, RadioIndicator] as const;
