import { Component, computed, Directive, input } from "@angular/core";
import {
    SearchFieldClearButton as SearchFieldClearButtonPrimitive,
    SearchFieldInput as SearchFieldInputPrimitive,
    SearchFieldRoot as SearchFieldRootPrimitive,
} from "@fragiola/primitives-angular/search-field";
import { LucideSearch, LucideX } from "@lucide/angular";
import { clickable } from "#/atoms/clickable";
import { field } from "#/families/field";
import { cn } from "#/lib/cn";

// SearchField — a search box, in Angular (React's: ui/search-field.tsx,
// which lists the keys). Primitives-backed: Fragiola Primitives'
// SearchField on every base. The control is only its middle (rule 3): it
// goes in a Field.Row, which draws the box.
//
//   <div fuiFieldRow>
//     <div fuiSearchFieldRoot [(value)]="query" (valueSubmit)="search($event)">
//       <span fuiSearchFieldIcon></span>               the search glass unless given content
//       <input fuiSearchFieldInput aria-label="Search members" />
//       <button fuiSearchFieldClearButton aria-label="Clear search"></button>
//     </div>
//   </div>

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** A part's own classes, merged with the consumer's `class`. */
@Directive()
abstract class SearchFieldPart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected abstract readonly own: ClassValue;
    protected readonly classes = computed(() => cn(this.own, this.userClass()));
}

/** Root — the control's area (`field.body`); `[(value)]`, `(valueSubmit)` and the rest go to the primitive. */
@Directive({
    selector: "[fuiSearchFieldRoot]",
    hostDirectives: [
        {
            directive: SearchFieldRootPrimitive,
            inputs: [
                "value",
                "defaultValue",
                "disabled",
                "readOnly",
                "required",
                "name",
                "id",
            ],
            outputs: ["valueChange", "valueChangeDetails", "valueSubmit"],
        },
    ],
    host: { "data-slot": "search-field", "[class]": "classes()" },
})
export class SearchFieldRoot extends SearchFieldPart {
    protected readonly own = cn(field.body(), "items-center");
}

/** Icon — the search glass, a `field.inset` at the inline start, unless given content. */
@Component({
    selector: "[fuiSearchFieldIcon]",
    imports: [LucideSearch],
    host: {
        "data-slot": "search-field-icon",
        "aria-hidden": "true",
        "[class]": "classes()",
    },
    template: `<ng-content><svg lucideSearch></svg></ng-content>`,
})
export class SearchFieldIcon extends SearchFieldPart {
    protected readonly own = cn(field.inset(), "self-stretch");
}

/** Input — the bare control (`field.control`), without the browser's own clear button. */
@Directive({
    selector: "[fuiSearchFieldInput]",
    hostDirectives: [SearchFieldInputPrimitive],
    host: { "data-slot": "search-field-input", "[class]": "classes()" },
})
export class SearchFieldInput extends SearchFieldPart {
    protected readonly own = cn(
        field.control(),
        "self-stretch [&::-webkit-search-cancel-button]:appearance-none",
    );
}

/** ClearButton — a small ghost Clickable, hidden while the field is empty; an × unless given content. */
@Component({
    selector: "[fuiSearchFieldClearButton]",
    imports: [LucideX],
    hostDirectives: [SearchFieldClearButtonPrimitive],
    host: { "data-slot": "search-field-clear-button", "[class]": "classes()" },
    template: `<ng-content><svg lucideX></svg></ng-content>`,
})
export class SearchFieldClearButton extends SearchFieldPart {
    protected readonly own = cn(
        clickable({ variant: "ghost", shape: "square", size: "sm" }),
        "me-0.5 shrink-0 text-palette-accent/85 data-empty:hidden",
    );
}

/** SearchField's directives and components, for a component's `imports`. */
export const SEARCH_FIELD = [
    SearchFieldRoot,
    SearchFieldIcon,
    SearchFieldInput,
    SearchFieldClearButton,
] as const;
