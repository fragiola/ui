import { computed, Directive, input, numberAttribute } from "@angular/core";
import { FieldControl } from "@fragiola/primitives-angular/field";
import { field } from "#/families/field";
import { cn } from "#/lib/cn";

// Bare control — numeric, in Angular (React's: atoms/fields/numeric.tsx).
// The THESIS TEST: a new control is only its middle, without a single line
// of box styling (border, background, focus ring, invalid state, theme), all
// of which lives on the field around it.
//
// `<input fuiNumeric>` is an `input type="number"` with step/min/max and the
// keyboard increment (ArrowUp/ArrowDown by step, within min and max), with
// Fragiola Primitives' FieldControl for the a11y wiring.

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** An optional number attribute: `min="0"`, or nothing. */
function optionalNumber(value: unknown): number | undefined {
    return value === undefined || value === null || value === ""
        ? undefined
        : numberAttribute(value);
}

@Directive({
    selector: "[fuiNumeric]",
    hostDirectives: [
        {
            directive: FieldControl,
            inputs: ["value", "defaultValue", "id", "name", "disabled"],
            outputs: ["valueChange", "valueChangeDetails"],
        },
    ],
    host: {
        "data-slot": "numeric",
        type: "number",
        "[attr.min]": "min() ?? null",
        "[attr.max]": "max() ?? null",
        "[attr.step]": "step()",
        "[class]": "classes()",
        "(keydown)": "onKeyDown($event)",
    },
})
export class Numeric {
    readonly min = input(undefined, { transform: optionalNumber });
    readonly max = input(undefined, { transform: optionalNumber });
    readonly step = input(1, { transform: numberAttribute });
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn(field.control(), this.userClass()),
    );

    protected onKeyDown(event: KeyboardEvent): void {
        if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
        const target = event.currentTarget as HTMLInputElement;
        const base = Number.parseFloat(target.value);
        const current = Number.isFinite(base) ? base : 0;
        const dir = event.key === "ArrowUp" ? 1 : -1;
        const next = current + dir * this.step();
        const min = this.min();
        const max = this.max();
        const clamped =
            min !== undefined && next < min
                ? min
                : max !== undefined && next > max
                  ? max
                  : next;
        target.value = String(clamped);
    }
}
