import { computed, Directive, input } from "@angular/core";
import {
    FieldsetLegend as FieldsetLegendPrimitive,
    FieldsetRoot as FieldsetRootPrimitive,
} from "@fragiola/primitives-angular/fieldset";
import { field } from "#/families/field";
import { cn } from "#/lib/cn";

// Fieldset — a group of fields under one name, in Angular (React's:
// ui/fieldset.tsx): a native `<fieldset>`, named by its Legend
// (`aria-labelledby`). `disabled` on the Root disables every field inside
// it. Fragiola Primitives' Fieldset provides the behaviour. The legend is a
// label (`field.label`); the root draws no box: the fields inside it are the
// boxes, a column apart like a form's.
//
//   <fieldset fuiFieldsetRoot [disabled]="locked">
//     <div fuiFieldsetLegend>Shipping address</div>
//     <div fuiFieldRoot>…</div>
//   </fieldset>

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** A part's own classes, merged with the consumer's `class`. */
@Directive()
abstract class FieldsetPart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected abstract readonly own: ClassValue;
    protected readonly classes = computed(() => cn(this.own, this.userClass()));
}

@Directive({
    selector: "[fuiFieldsetRoot]",
    hostDirectives: [
        { directive: FieldsetRootPrimitive, inputs: ["disabled"] },
    ],
    host: { "data-slot": "fieldset", "[class]": "classes()" },
})
export class FieldsetRoot extends FieldsetPart {
    protected readonly own = "m-0 flex min-w-0 flex-col gap-4 border-0 p-0";
}

@Directive({
    selector: "[fuiFieldsetLegend]",
    hostDirectives: [{ directive: FieldsetLegendPrimitive, inputs: ["id"] }],
    host: { "data-slot": "fieldset-legend", "[class]": "classes()" },
})
export class FieldsetLegend extends FieldsetPart {
    protected readonly own = cn(field.label(), "text-sm");
}

/** Fieldset's directives, for a component's `imports`. */
export const FIELDSET = [FieldsetRoot, FieldsetLegend] as const;
