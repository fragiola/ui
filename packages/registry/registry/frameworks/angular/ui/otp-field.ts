import { computed, Directive, input } from "@angular/core";
import {
    OTPFieldInput as OTPFieldInputPrimitive,
    OTPFieldRoot as OTPFieldRootPrimitive,
} from "@fragiola/primitives-angular/otp-field";
import { Separator as SeparatorPrimitive } from "@fragiola/primitives-angular/separator";
import { field } from "#/families/field";
import { cn } from "#/lib/cn";

// OTPField — a one-time code, one character per slot, in Angular (React's:
// ui/otp-field.tsx, which lists the keys). Fragiola Primitives' OTPField
// provides the behaviour; each slot is a control box (`field.row` around
// one centred character, `h-control` square). Each part is a directive on
// the consumer's own element:
//
//   <div fuiOTPFieldRoot [length]="6" (valueComplete)="check($event.value)">
//     <input fuiOTPFieldInput aria-label="Digit 1 of 6" />
//     …
//     <div fuiOTPFieldSeparator></div>
//     <input fuiOTPFieldInput aria-label="Digit 4 of 6" />
//   </div>
//
// Separator: Fragiola Primitives' OTPField has none, so the part is its
// Separator, vertical: a short `line` dash between two groups of slots.

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** A part's own classes, merged with the consumer's `class`. */
@Directive()
abstract class OTPFieldPart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected abstract readonly own: ClassValue;
    protected readonly classes = computed(() => cn(this.own, this.userClass()));
}

/** Root — a row of slots; `[(value)]`, `length` and the rest go to the primitive. */
@Directive({
    selector: "[fuiOTPFieldRoot]",
    hostDirectives: [
        {
            directive: OTPFieldRootPrimitive,
            inputs: [
                "length",
                "value",
                "defaultValue",
                "validationType",
                "mask",
                "autoComplete",
                "inputMode",
                "required",
                "readOnly",
                "disabled",
                "name",
                "id",
            ],
            outputs: [
                "valueChange",
                "valueChangeDetails",
                "valueComplete",
                "valueInvalid",
            ],
        },
    ],
    host: { "data-slot": "otp-field", "[class]": "classes()" },
})
export class OTPFieldRoot extends OTPFieldPart {
    protected readonly own =
        "flex w-fit items-center gap-2 has-disabled:opacity-50";
}

/** Input — one slot: the field's box around one centred character. Name it by its position. */
@Directive({
    selector: "[fuiOTPFieldInput]",
    hostDirectives: [OTPFieldInputPrimitive],
    host: { "data-slot": "otp-field-input", "[class]": "classes()" },
})
export class OTPFieldInput extends OTPFieldPart {
    protected readonly own = cn(
        field.row(),
        "field-control h-control w-9 shrink-0 px-0 text-center text-base tabular-nums caret-palette-ring disabled:cursor-not-allowed",
    );
}

/**
 * Separator — Fragiola Primitives' Separator, vertical (React fixes its
 * orientation): a short dash between two groups of slots. The host's
 * bindings win over its host directive's.
 */
@Directive({
    selector: "[fuiOTPFieldSeparator]",
    hostDirectives: [{ directive: SeparatorPrimitive, inputs: ["decorative"] }],
    host: {
        "data-slot": "otp-field-separator",
        "[attr.aria-orientation]": "'vertical'",
        "[attr.data-orientation]": "'vertical'",
        "[class]": "classes()",
    },
})
export class OTPFieldSeparator extends OTPFieldPart {
    protected readonly own =
        "h-0.5 w-2.5 shrink-0 rounded-full bg-palette-line";
}

/** OTPField's directives, for a component's `imports`. */
export const OTP_FIELD = [
    OTPFieldRoot,
    OTPFieldInput,
    OTPFieldSeparator,
] as const;
