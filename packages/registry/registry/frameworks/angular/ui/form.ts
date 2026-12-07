import { computed, Directive, input } from "@angular/core";
import { Form as FormPrimitive } from "@fragiola/primitives-angular/form";
import { cn } from "#/lib/cn";

// Form — a native `<form>` that its Fields validate together, in Angular
// (React's: ui/form.tsx). Fragiola Primitives' Form provides the behaviour:
// `validationMode` for every Field inside it, and `errors` — a server's
// answer, keyed by a Field's `name` — shown on those Fields until their
// value changes (`(clearErrors)` reports what is left). Errors are shown by
// the Fields, never by the form: an invalid Field turns `palette-danger` by
// inheritance and its `*fuiFieldError` shows the message. The form only
// lays the fields out, a column apart.
//
//   <form fuiForm [errors]="errors()" (clearErrors)="errors.set($event)" (submit)="send($event)">
//     <div fuiFieldRoot name="email">…</div>
//   </form>

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

@Directive({
    selector: "[fuiForm]",
    hostDirectives: [
        {
            directive: FormPrimitive,
            inputs: ["errors", "validationMode"],
            outputs: ["clearErrors"],
        },
    ],
    host: { "data-slot": "form", "[class]": "classes()" },
})
export class Form {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn("flex w-full flex-col gap-4", this.userClass()),
    );
}
