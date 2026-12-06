import { computed, Directive, input } from "@angular/core";
import { FieldControl } from "@fragiola/primitives-angular/field";
import { field } from "#/families/field";
import { cn } from "#/lib/cn";

// Bare control — multiline text, in Angular (React's:
// atoms/fields/textarea.tsx). Same rule as Input: no box of its own. The
// element is the consumer's `<textarea fuiTextarea rows="4">`, with Fragiola
// Primitives' FieldControl for the a11y wiring. Variable height: the
// textarea takes rows, and the field body around it uses min-h-control (not
// a fixed height), so it grows with its content without a size variant.

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

@Directive({
    selector: "[fuiTextarea]",
    hostDirectives: [
        {
            directive: FieldControl,
            inputs: ["value", "defaultValue", "id", "name", "disabled"],
            outputs: ["valueChange", "valueChangeDetails"],
        },
    ],
    host: { "data-slot": "textarea", "[class]": "classes()" },
})
export class Textarea {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn(field.control(), "min-h-control", this.userClass()),
    );
}
