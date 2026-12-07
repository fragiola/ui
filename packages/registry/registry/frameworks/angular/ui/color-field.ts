import { computed, Directive, input } from "@angular/core";
import {
    ColorFieldInput as ColorFieldInputPrimitive,
    ColorFieldRoot as ColorFieldRootPrimitive,
} from "@fragiola/primitives-angular/color-field";
import { field } from "#/families/field";
import { cn } from "#/lib/cn";

// ColorField — a colour typed as text, in Angular (React's:
// ui/color-field.tsx, spec/color-field.md): a hex value (`#336699`; `rgb()`
// and `hsl()` are read too), committed on Enter or blur; ArrowUp and
// ArrowDown step it as a 24-bit number. With `channel` it edits one channel
// as a spinbutton (`120°`, `50%`) with the channel's steps. A text that is
// no colour goes back to the value. Inside a ColorPicker, a field without a
// value of its own binds to the picker's colour.
//
// The control is only its middle (rule 3): it goes in a Field.Row, which
// draws the box, the height and the focus ring. It adds no family.
//   Root   the control's area, `field.body`; renders the hidden input
//   Input  the bare control, `field.control` (the marker, the type, the
//          padding)
//
//   <div fuiFieldRow>
//     <div fuiColorFieldRoot [(value)]="color" name="brand">
//       <input fuiColorFieldInput aria-label="Brand color" />
//     </div>
//   </div>

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** A part's own classes, merged with the consumer's `class`. */
@Directive()
abstract class ColorFieldPart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected abstract readonly own: ClassValue;
    protected readonly classes = computed(() => cn(this.own, this.userClass()));
}

/** Root — the control's area; `[(value)]`, `channel`, `colorSpace`, `name`, `disabled`, … */
@Directive({
    selector: "[fuiColorFieldRoot]",
    hostDirectives: [
        {
            directive: ColorFieldRootPrimitive,
            inputs: [
                "value",
                "defaultValue",
                "channel",
                "colorSpace",
                "locale",
                "name",
                "id",
                "disabled",
                "readOnly",
                "required",
            ],
            outputs: ["valueChange", "valueChangeDetails"],
        },
    ],
    host: { "data-slot": "color-field", "[class]": "classes()" },
})
export class ColorFieldRoot extends ColorFieldPart {
    protected readonly own = cn(field.body(), "items-center");
}

/** Input — the consumer's bare `<input>`, its digits tabular. */
@Directive({
    selector: "[fuiColorFieldInput]",
    hostDirectives: [ColorFieldInputPrimitive],
    host: { "data-slot": "color-field-input", "[class]": "classes()" },
})
export class ColorFieldInput extends ColorFieldPart {
    protected readonly own = cn(field.control(), "self-stretch tabular-nums");
}

/** ColorField's directives, for a component's `imports`. */
export const COLOR_FIELD = [ColorFieldRoot, ColorFieldInput] as const;
