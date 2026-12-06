import { computed, Directive, input } from "@angular/core";
import { FieldControl } from "@fragiola/primitives-angular/field";
import { field } from "#/families/field";
import { cn } from "#/lib/cn";

// Bare control — text, in Angular (React's: atoms/fields/input.tsx). No
// border, background, focus ring, invalid state or theme: all of that lives
// on the Field.Row around it. `<input fuiInput>` is Fragiola Primitives'
// FieldControl (id, aria-labelledby, aria-describedby, validation) inside a
// Field.Root; outside one, a plain input. Colour comes from a palette class
// on the field, never from the control.

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

@Directive({
    selector: "[fuiInput]",
    hostDirectives: [
        {
            directive: FieldControl,
            inputs: ["value", "defaultValue", "id", "name", "disabled"],
            outputs: ["valueChange", "valueChangeDetails"],
        },
    ],
    host: { "data-slot": "input", "[class]": "classes()" },
})
export class Input {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn(field.control(), this.userClass()),
    );
}
