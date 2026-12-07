import { NgTemplateOutlet } from "@angular/common";
import {
    Component,
    computed,
    Directive,
    forwardRef,
    inject,
    input,
} from "@angular/core";
import {
    AutocompleteClear as AutocompleteClearPrimitive,
    AutocompleteEmpty as AutocompleteEmptyPrimitive,
    AutocompleteGroupLabel as AutocompleteGroupLabelPrimitive,
    AutocompleteGroup as AutocompleteGroupPrimitive,
    AutocompleteInputGroup as AutocompleteInputGroupPrimitive,
    AutocompleteInput as AutocompleteInputPrimitive,
    AutocompleteItem as AutocompleteItemPrimitive,
    AutocompleteList as AutocompleteListPrimitive,
    AutocompletePopup,
    AutocompletePortal,
    AutocompletePositioner,
    AutocompleteRoot as AutocompleteRootPrimitive,
    AutocompleteSeparator as AutocompleteSeparatorPrimitive,
    AutocompleteStatus as AutocompleteStatusPrimitive,
    AutocompleteTrigger as AutocompleteTriggerPrimitive,
} from "@fragiola/primitives-angular/autocomplete";
import { LucideChevronDown, LucideX } from "@lucide/angular";
import { clickable } from "#/atoms/clickable";
import { field } from "#/families/field";
import { menu } from "#/families/menu";
import {
    type ClassValue,
    MenuContentPart,
    type MenuPlacement,
} from "#/families/menu/parts";
import { popup } from "#/families/popup";
import { cn } from "#/lib/cn";

// Autocomplete — a text input that suggests, in Angular (React's:
// ui/autocomplete.tsx on the Fragiola Primitives base): the value is the
// text typed, and the list offers completions to pick (a search box, a tag,
// a city). Unlike a Combobox, it selects nothing: picking an item fills the
// input. Fragiola Primitives' Autocomplete provides the behaviour: filtering
// (`filter`, `limit`), `mode` (list, inline completion or both), the
// highlighted item under the arrows, Enter to pick, Escape to close.
//
// It is Combobox's recombination, field + popup + menu, and declares no
// style of its own: InputGroup the box (`field.row`), Input the bare
// control in it; Trigger a ghost Clickable with the chevron, Clear one with
// an × (shown while there is text: its primitive is structural, so the
// consumer's element only holds the button); Content the floating box
// (`popup.content`); Item a menu item (`menu.item`, no check: nothing is
// selected); GroupLabel `menu.label`, Separator `menu.separator`; Empty
// secondary text, Status the live region, visually hidden. The List's
// matching entries are its `entries()` (through `exportAs`, React's
// function child).
//
//   <ng-container fuiAutocompleteRoot [items]="cities">
//     <div fuiAutocompleteInputGroup>
//       <input fuiAutocompleteInput placeholder="City…" />
//       <span fuiAutocompleteClear></span>
//       <button fuiAutocompleteTrigger></button>
//     </div>
//     <ng-template fuiAutocompleteContent>
//       <div fuiAutocompleteEmpty>No city matches.</div>
//       <div fuiAutocompleteList #list="fuiAutocompleteList">
//         @for (city of list.entries(); track city) {
//           <div fuiAutocompleteItem [value]="city">{{ city }}</div>
//         }
//       </div>
//     </ng-template>
//   </ng-container>

/** A part's own classes, merged with the consumer's `class`. */
@Directive({ host: { "[class]": "classes()" } })
abstract class AutocompletePart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected abstract readonly own: ClassValue;
    protected readonly classes = computed(() => cn(this.own, this.userClass()));
}

/** Root — holds the text (`[(value)]`), the suggestions (`items`) and the list's state. It renders no element. */
@Directive({
    selector: "[fuiAutocompleteRoot]",
    hostDirectives: [
        {
            directive: AutocompleteRootPrimitive,
            inputs: [
                "items",
                "mode",
                "filter",
                "limit",
                "locale",
                "itemToStringValue",
                "openOnInputClick",
                "autoHighlight",
                "open",
                "defaultOpen",
                "value",
                "defaultValue",
                "name",
                "required",
                "disabled",
            ],
            outputs: [
                "openChange",
                "openChangeDetails",
                "openChangeComplete",
                "valueChange",
                "valueChangeDetails",
            ],
        },
    ],
    host: { "data-slot": "autocomplete" },
})
export class AutocompleteRoot {}

/** InputGroup — the box (`field.row`) holding the Input and its buttons; the list opens under it. */
@Directive({
    selector: "[fuiAutocompleteInputGroup]",
    hostDirectives: [AutocompleteInputGroupPrimitive],
    host: { "data-slot": "autocomplete-input-group" },
})
export class AutocompleteInputGroup extends AutocompletePart {
    protected readonly own = cn(
        field.row(),
        "flex-row items-center gap-1.5 px-3 py-2",
    );
}

/** Input — the consumer's `<input>`, the bare control in the box. */
@Directive({
    selector: "[fuiAutocompleteInput]",
    hostDirectives: [AutocompleteInputPrimitive],
    host: { "data-slot": "autocomplete-input" },
})
export class AutocompleteInput extends AutocompletePart {
    protected readonly own =
        "field-control min-w-0 flex-1 bg-transparent text-sm text-palette-accent outline-none placeholder:text-palette-accent/85";
}

/**
 * Trigger — the consumer's button, a ghost Clickable (square, extra small)
 * with the chevron; its label is "Show suggestions" unless `aria-label`
 * says otherwise.
 */
@Component({
    selector: "[fuiAutocompleteTrigger]",
    imports: [LucideChevronDown],
    hostDirectives: [AutocompleteTriggerPrimitive],
    host: {
        "data-slot": "autocomplete-trigger",
        "[attr.aria-label]": "label()",
        "[class]": "classes()",
    },
    template: `<svg lucideChevronDown [class]="chevron"></svg>`,
})
export class AutocompleteTrigger {
    readonly #root = inject(AutocompleteRootPrimitive);
    readonly userClass = input<ClassValue>("", { alias: "class" });
    readonly label = input("Show suggestions", { alias: "aria-label" });
    protected readonly chevron = "size-icon text-palette-accent/85";
    protected readonly classes = computed(() =>
        cn(
            clickable({
                variant: "ghost",
                shape: "square",
                size: "xs",
                disabled: this.#root.isDisabled() || undefined,
            }),
            this.userClass(),
        ),
    );
}

/**
 * Clear — empties the text: a ghost Clickable (square, extra small) with an
 * ×, rendered only while there is text. Its primitive is structural, so the
 * consumer's element holds the button (its display is contents); `class`
 * and `aria-label` ("Clear" by default) go to the button.
 */
@Component({
    selector: "[fuiAutocompleteClear]",
    imports: [AutocompleteClearPrimitive, LucideX],
    host: { class: "contents", "[attr.aria-label]": "null" },
    template: `<button *autocompleteClear data-slot="autocomplete-clear" [class]="classes()" [attr.aria-label]="label()"><svg lucideX [class]="icon"></svg></button>`,
})
export class AutocompleteClear {
    readonly #root = inject(AutocompleteRootPrimitive);
    readonly userClass = input<ClassValue>("", { alias: "class" });
    readonly label = input("Clear", { alias: "aria-label" });
    protected readonly icon = "size-icon";
    protected readonly classes = computed(() =>
        cn(
            clickable({
                variant: "ghost",
                shape: "square",
                size: "xs",
                disabled: this.#root.isDisabled() || undefined,
            }),
            this.userClass(),
        ),
    );
}

/** The portal, positioner and popup of a Content. */
@Component({
    selector: "fui-autocomplete-frame",
    imports: [
        AutocompletePortal,
        AutocompletePositioner,
        AutocompletePopup,
        NgTemplateOutlet,
    ],
    host: { class: "contents" },
    template: `<ng-container *autocompletePortal><div autocompletePositioner [class]="positioner" [collisionPadding]="content.collisionPadding" [side]="content.placement().side" [align]="content.placement().align" [sideOffset]="content.placement().sideOffset" [alignOffset]="content.placement().alignOffset"><div autocompletePopup [attr.data-slot]="content.marks['data-slot']" [class]="content.classes()"><ng-container [ngTemplateOutlet]="content.template" /></div></div></ng-container>`,
})
class AutocompleteFrame {
    protected readonly content = inject(MenuContentPart);
    protected readonly positioner = "isolate z-50 outline-none";
}

/** Content — the floating box (`popup.content`), under the InputGroup, aligned to its start, 4px away. */
@Directive({
    selector: "[fuiAutocompleteContent]",
    providers: [
        {
            provide: MenuContentPart,
            useExisting: forwardRef(() => AutocompleteContent),
        },
    ],
})
export class AutocompleteContent extends MenuContentPart {
    protected override readonly defaults: MenuPlacement = {
        align: "start",
        alignOffset: 0,
        side: "bottom",
        sideOffset: 4,
    };
    override readonly marks = { "data-slot": "autocomplete-content" };
    override readonly classes = computed(() =>
        cn(popup.content(), this.userClass()),
    );
    protected readonly frame = AutocompleteFrame;
}

/**
 * List — the listbox, a column. With the Root's `items`, its `entries()`
 * are the matching suggestions, or groups with theirs
 * (`#list="fuiAutocompleteList"`).
 */
@Directive({
    selector: "[fuiAutocompleteList]",
    exportAs: "fuiAutocompleteList",
    hostDirectives: [AutocompleteListPrimitive],
    host: { "data-slot": "autocomplete-list" },
})
export class AutocompleteList extends AutocompletePart {
    readonly #list = inject(AutocompleteListPrimitive);
    protected readonly own = "flex flex-col gap-1";
    /** The matching entries: `@for (entry of list.entries(); track entry)`. */
    readonly entries = computed(() => this.#list.entries());
}

/** Item — a suggestion, a menu item (`menu.item`): nothing is selected. */
@Directive({
    selector: "[fuiAutocompleteItem]",
    hostDirectives: [
        {
            directive: AutocompleteItemPrimitive,
            inputs: ["value", "disabled"],
        },
    ],
    host: { "data-slot": "autocomplete-item" },
})
export class AutocompleteItem extends AutocompletePart {
    protected readonly own = menu.item();
}

/** Group — a column of suggestions, named by its GroupLabel. */
@Directive({
    selector: "[fuiAutocompleteGroup]",
    hostDirectives: [AutocompleteGroupPrimitive],
    host: { "data-slot": "autocomplete-group" },
})
export class AutocompleteGroup extends AutocompletePart {
    protected readonly own = "flex flex-col gap-1";
}

/** GroupLabel — a group's label (`menu.label`). */
@Directive({
    selector: "[fuiAutocompleteGroupLabel]",
    hostDirectives: [AutocompleteGroupLabelPrimitive],
    host: { "data-slot": "autocomplete-group-label" },
})
export class AutocompleteGroupLabel extends AutocompletePart {
    protected readonly own = menu.label();
}

/** Separator — a line between groups (`menu.separator`). */
@Directive({
    selector: "[fuiAutocompleteSeparator]",
    hostDirectives: [AutocompleteSeparatorPrimitive],
    host: { "data-slot": "autocomplete-separator" },
})
export class AutocompleteSeparator extends AutocompletePart {
    protected readonly own = menu.separator();
}

/** Empty — what shows when nothing matches, in secondary text (a live region, hidden while empty). */
@Directive({
    selector: "[fuiAutocompleteEmpty]",
    hostDirectives: [AutocompleteEmptyPrimitive],
    host: { "data-slot": "autocomplete-empty" },
})
export class AutocompleteEmpty extends AutocompletePart {
    protected readonly own = "p-2 text-sm text-palette-accent/85 empty:hidden";
}

/** Status — a polite live region for the consumer's text, visually hidden. */
@Directive({
    selector: "[fuiAutocompleteStatus]",
    hostDirectives: [AutocompleteStatusPrimitive],
    host: { "data-slot": "autocomplete-status" },
})
export class AutocompleteStatus extends AutocompletePart {
    protected readonly own = "sr-only";
}

/** Autocomplete's directives and components, for a component's `imports`. */
export const AUTOCOMPLETE = [
    AutocompleteRoot,
    AutocompleteInputGroup,
    AutocompleteInput,
    AutocompleteTrigger,
    AutocompleteClear,
    AutocompleteContent,
    AutocompleteList,
    AutocompleteItem,
    AutocompleteGroup,
    AutocompleteGroupLabel,
    AutocompleteSeparator,
    AutocompleteEmpty,
    AutocompleteStatus,
] as const;
