import { Component, computed, Directive, input } from "@angular/core";
import {
    PasswordInputInput as PasswordInputInputPrimitive,
    PasswordInputRoot as PasswordInputRootPrimitive,
    PasswordInputVisibilityTrigger as PasswordInputVisibilityTriggerPrimitive,
} from "@fragiola/primitives-angular/password-input";
import { LucideEye, LucideEyeOff } from "@lucide/angular";
import { clickable } from "#/atoms/clickable";
import { field } from "#/families/field";
import { cn } from "#/lib/cn";

// PasswordInput — a password with a button that shows and hides it, in
// Angular (React's: ui/password-input.tsx, which says what the trigger
// announces). Primitives-backed: Fragiola Primitives' PasswordInput on
// every base. The control is only its middle (rule 3): it goes in a
// Field.Row, which draws the box.
//
//   <div fuiFieldRow>
//     <div fuiPasswordInputRoot id="password" [(value)]="password">
//       <input fuiPasswordInputInput autocomplete="current-password" />
//       <button fuiPasswordInputVisibilityTrigger aria-label="Show password"></button>
//     </div>
//   </div>

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** A part's own classes, merged with the consumer's `class`. */
@Directive()
abstract class PasswordInputPart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected abstract readonly own: ClassValue;
    protected readonly classes = computed(() => cn(this.own, this.userClass()));
}

/** Root — the control's area (`field.body`); `[(value)]`, `[(visible)]` and the rest go to the primitive. */
@Directive({
    selector: "[fuiPasswordInputRoot]",
    hostDirectives: [
        {
            directive: PasswordInputRootPrimitive,
            inputs: [
                "value",
                "defaultValue",
                "visible",
                "defaultVisible",
                "disabled",
                "readOnly",
                "required",
                "name",
                "id",
            ],
            outputs: [
                "valueChange",
                "valueChangeDetails",
                "visibleChange",
                "visibleChangeDetails",
            ],
        },
    ],
    host: { "data-slot": "password-input", "[class]": "classes()" },
})
export class PasswordInputRoot extends PasswordInputPart {
    protected readonly own = cn(field.body(), "items-center");
}

/** Input — the bare control (`field.control`); the primitive switches its type and keeps the selection. */
@Directive({
    selector: "[fuiPasswordInputInput]",
    hostDirectives: [PasswordInputInputPrimitive],
    host: { "data-slot": "password-input-input", "[class]": "classes()" },
})
export class PasswordInputInput extends PasswordInputPart {
    protected readonly own = cn(field.control(), "self-stretch");
}

/**
 * VisibilityTrigger — a toggle button whose name is yours: a small ghost
 * Clickable at the area's inline end, with the eye (hidden) or the crossed
 * eye (shown) unless given content.
 */
@Component({
    selector: "[fuiPasswordInputVisibilityTrigger]",
    imports: [LucideEye, LucideEyeOff],
    hostDirectives: [PasswordInputVisibilityTriggerPrimitive],
    host: {
        "data-slot": "password-input-visibility-trigger",
        "[class]": "classes()",
    },
    template: `<ng-content><svg lucideEye class="in-data-visible:hidden"></svg><svg lucideEyeOff class="hidden in-data-visible:block"></svg></ng-content>`,
})
export class PasswordInputVisibilityTrigger extends PasswordInputPart {
    protected readonly own = cn(
        clickable({ variant: "ghost", shape: "square", size: "sm" }),
        "me-0.5 shrink-0 text-palette-accent/85",
    );
}

/** PasswordInput's directives and components, for a component's `imports`. */
export const PASSWORD_INPUT = [
    PasswordInputRoot,
    PasswordInputInput,
    PasswordInputVisibilityTrigger,
] as const;
