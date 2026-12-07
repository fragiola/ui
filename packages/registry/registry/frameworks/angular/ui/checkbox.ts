import { Component, computed, Directive, input } from "@angular/core";
import {
    CheckboxIndicator as CheckboxIndicatorPrimitive,
    CheckboxRoot as CheckboxRootPrimitive,
} from "@fragiola/primitives-angular/checkbox";
import { LucideCheck, LucideMinus } from "@lucide/angular";
import { choice } from "#/families/choice";
import { cn } from "#/lib/cn";

// Checkbox — a checkable box, in Angular (React's: ui/checkbox.tsx). The
// choice family's `mark` (the box) and `indicator` (the check); Fragiola
// Primitives' Checkbox provides the behaviour (checked, unchecked,
// indeterminate, keyboard, ARIA). No size variant, no tone prop: tone is a
// palette class.
//
//   <button fuiCheckboxRoot id="terms" [(checked)]="terms">
//     <span fuiCheckboxIndicator></span>    the check (the dash when indeterminate), only while checked
//   </button>
//
// The primitive's Indicator is structural (it adds and removes its element),
// so the Indicator is a component whose host is `contents` and whose
// template holds the element React renders, with its icons.

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** Root — the box, the choice family's `mark`: `[(checked)]`, `indeterminate`, `value` and `parent` (in a CheckboxGroup). */
@Directive({
    selector: "[fuiCheckboxRoot]",
    hostDirectives: [
        {
            directive: CheckboxRootPrimitive,
            inputs: [
                "checked",
                "defaultChecked",
                "indeterminate",
                "disabled",
                "required",
                "name",
                "value",
                "parent",
            ],
            outputs: ["checkedChange", "checkedChangeDetails"],
        },
    ],
    host: { "data-slot": "checkbox", "[class]": "classes()" },
})
export class CheckboxRoot {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn(choice.mark(), this.userClass()),
    );
}

/**
 * Indicator — the check, `size-icon-xs` with a heavier stroke so it reads at
 * that size; the dash when the box is indeterminate. Rendered only while
 * the box is checked or indeterminate.
 */
@Component({
    selector: "[fuiCheckboxIndicator]",
    imports: [CheckboxIndicatorPrimitive, LucideCheck, LucideMinus],
    host: { class: "contents" },
    template: `<span *checkboxIndicator data-slot="checkbox-indicator" [class]="classes()"><svg lucideCheck [class]="check" [strokeWidth]="3"></svg><svg lucideMinus [class]="dash" [strokeWidth]="3"></svg></span>`,
})
export class CheckboxIndicator {
    protected readonly check = "size-icon-xs in-data-indeterminate:hidden";
    protected readonly dash = "hidden size-icon-xs in-data-indeterminate:block";
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn(choice.indicator(), this.userClass()),
    );
}

/** Checkbox's directives and components, for a component's `imports`. */
export const CHECKBOX = [CheckboxRoot, CheckboxIndicator] as const;
