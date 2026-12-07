import { Component, computed, input } from "@angular/core";
import { LucideDynamicIcon, type LucideIconInput } from "@lucide/angular";
import { KINDS, type StepKind } from "#/blocks/builder-04/data";
import { cn } from "#/lib/cn";

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

// A step's icon on a tile in its kind's colour (a recessed adornment, its
// palette's `soft`): blue triggers, green actions, purple conditions,
// orange delays, and danger while the validation finds the step loose.
// `iconOf` (which icon a step wears) is in step-format.ts. On the
// consumer's `<span>`:
//
//   <span fuiStepIcon [kind]="kind" [icon]="icon"></span>
@Component({
    selector: "[fuiStepIcon]",
    imports: [LucideDynamicIcon],
    host: { "aria-hidden": "true", "[class]": "classes()" },
    template: `<svg [lucideIcon]="icon()" [class]="glyph"></svg>`,
})
export class StepIcon {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    readonly kind = input.required<StepKind>();
    readonly icon = input.required<LucideIconInput>();
    readonly danger = input(false);
    protected readonly classes = computed(() =>
        cn(
            this.danger() ? "palette-danger" : KINDS[this.kind()].palette,
            "grid size-8 shrink-0 place-items-center rounded-md bg-palette-soft text-palette-accent",
            this.userClass(),
        ),
    );
    protected readonly glyph = "size-icon";
}
