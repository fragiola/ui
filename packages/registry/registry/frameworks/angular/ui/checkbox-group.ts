import { computed, Directive, input } from "@angular/core";
import { CheckboxGroup as CheckboxGroupPrimitive } from "@fragiola/primitives-angular/checkbox-group";
import { cn } from "#/lib/cn";

// CheckboxGroup — Checkboxes sharing one value, in Angular (React's:
// ui/checkbox-group.tsx): the list of the checked ones' `value`s. Fragiola
// Primitives' CheckboxGroup provides the behaviour. With `allValues`, a
// `<button fuiCheckboxRoot parent>` checks or clears them all and shows the
// mixed mark (`data-indeterminate`, the choice family's dash) while only
// some are checked. The group draws nothing: its checkboxes sit in
// `fuiFieldChoiceRoot`s, a column apart like RadioGroup's. The root is the
// root directly (not a namespace).
//
//   <div fuiCheckboxGroup [(value)]="granted" [allValues]="all">
//     <div fuiFieldChoiceRoot>
//       <button fuiCheckboxRoot id="read" value="read"><span fuiCheckboxIndicator></span></button>
//       <label fuiFieldLabel for="read">Read</label>
//     </div>
//   </div>

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

@Directive({
    selector: "[fuiCheckboxGroup]",
    hostDirectives: [
        {
            directive: CheckboxGroupPrimitive,
            inputs: ["value", "defaultValue", "allValues", "disabled"],
            outputs: ["valueChange", "valueChangeDetails"],
        },
    ],
    host: { "data-slot": "checkbox-group", "[class]": "classes()" },
})
export class CheckboxGroup {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn("flex flex-col gap-2", this.userClass()),
    );
}
