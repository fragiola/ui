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
    AutocompleteInputGroup as AutocompleteInputGroupPrimitive,
    AutocompleteInput as AutocompleteInputPrimitive,
    AutocompleteItem as AutocompleteItemPrimitive,
    AutocompletePopup,
    AutocompletePortal,
    AutocompletePositioner,
    AutocompleteRoot as AutocompleteRootPrimitive,
    AutocompleteStatus as AutocompleteStatusPrimitive,
    AutocompleteTrigger as AutocompleteTriggerPrimitive,
    AutocompleteVirtualList as AutocompleteVirtualListPrimitive,
    AutocompleteVirtualRow,
} from "@fragiola/primitives-angular/autocomplete-virtual";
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

// Autocomplete Virtual — an Autocomplete over thousands of items that
// renders only the matching options in view, in Angular (React's:
// ui/autocomplete-virtual.tsx; spec/virtual-lists.md): the first and last
// matches, the highlighted option with its neighbours stay rendered, so the
// arrows, the wrap through the input and opening on an end behave as with
// every option rendered; each option carries its place in the set, and
// `(loadMore)` asks for the next page.
//
// Primitives-backed, Autocomplete's twin, part for part, with the same
// family members in the same places (field + popup + menu), so the two look
// the same. The Root takes flat `items` (a virtual list has no groups); the
// List renders its rows (`rows()`, through `exportAs`), each an Item bound to
// its row (`[row]`): Fragiola Primitives' row directive marks it
// (`aria-setsize`, `aria-posinset`, `data-index`, its room as margins). The
// Content's classes are bound (`[class]`): Angular hands a template's
// static `class` to no directive.
//
//   <ng-container fuiAutocompleteVirtualRoot [items]="tags">
//     <div fuiAutocompleteVirtualInputGroup>
//       <input fuiAutocompleteVirtualInput aria-labelledby="tag-label" />
//       <span fuiAutocompleteVirtualClear></span>
//       <button fuiAutocompleteVirtualTrigger></button>
//     </div>
//     <ng-template fuiAutocompleteVirtualContent [class]="'max-h-80'">
//       <div fuiAutocompleteVirtualEmpty>No tag found.</div>
//       <div fuiAutocompleteVirtualList #list="fuiAutocompleteVirtualList">
//         @for (row of list.rows(); track row.index) {
//           <div fuiAutocompleteVirtualItem [row]="row" [value]="row.item">{{ row.item }}</div>
//         }
//       </div>
//     </ng-template>
//   </ng-container>

/** A part's own classes, merged with the consumer's `class`. */
@Directive({ host: { "[class]": "classes()" } })
abstract class AutocompleteVirtualPart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected abstract readonly own: ClassValue;
    protected readonly classes = computed(() => cn(this.own, this.userClass()));
}

/** Root — holds the text (`[(value)]`), the suggestions (`items`) and the list's state. It renders no element. */
@Directive({
    selector: "[fuiAutocompleteVirtualRoot]",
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
export class AutocompleteVirtualRoot {}

/** InputGroup — the box (`field.row`) holding the Input and its buttons; the list opens under it. */
@Directive({
    selector: "[fuiAutocompleteVirtualInputGroup]",
    hostDirectives: [AutocompleteInputGroupPrimitive],
    host: { "data-slot": "autocomplete-input-group" },
})
export class AutocompleteVirtualInputGroup extends AutocompleteVirtualPart {
    protected readonly own = cn(
        field.row(),
        "flex-row items-center gap-1.5 px-3 py-2",
    );
}

/** Input — the consumer's `<input>`, the bare control in the box. */
@Directive({
    selector: "[fuiAutocompleteVirtualInput]",
    hostDirectives: [AutocompleteInputPrimitive],
    host: { "data-slot": "autocomplete-input" },
})
export class AutocompleteVirtualInput extends AutocompleteVirtualPart {
    protected readonly own =
        "field-control min-w-0 flex-1 bg-transparent text-sm text-palette-accent outline-none placeholder:text-palette-accent/85";
}

/**
 * Trigger — the consumer's button, a ghost Clickable (square, extra small)
 * with the chevron; its label is "Show suggestions" unless `aria-label`
 * says otherwise.
 */
@Component({
    selector: "[fuiAutocompleteVirtualTrigger]",
    imports: [LucideChevronDown],
    hostDirectives: [AutocompleteTriggerPrimitive],
    host: {
        "data-slot": "autocomplete-trigger",
        "[attr.aria-label]": "label()",
        "[class]": "classes()",
    },
    template: `<svg lucideChevronDown [class]="chevron"></svg>`,
})
export class AutocompleteVirtualTrigger {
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
    selector: "[fuiAutocompleteVirtualClear]",
    imports: [AutocompleteClearPrimitive, LucideX],
    host: { class: "contents", "[attr.aria-label]": "null" },
    template: `<button *autocompleteClear data-slot="autocomplete-clear" [class]="classes()" [attr.aria-label]="label()"><svg lucideX [class]="icon"></svg></button>`,
})
export class AutocompleteVirtualClear {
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
    selector: "fui-autocomplete-virtual-frame",
    imports: [
        AutocompletePortal,
        AutocompletePositioner,
        AutocompletePopup,
        NgTemplateOutlet,
    ],
    host: { class: "contents" },
    template: `<ng-container *autocompletePortal><div autocompletePositioner [class]="positioner" [collisionPadding]="content.collisionPadding" [side]="content.placement().side" [align]="content.placement().align" [sideOffset]="content.placement().sideOffset" [alignOffset]="content.placement().alignOffset"><div autocompletePopup [attr.data-slot]="content.marks['data-slot']" [class]="content.classes()"><ng-container [ngTemplateOutlet]="content.template" /></div></div></ng-container>`,
})
class AutocompleteVirtualFrame {
    protected readonly content = inject(MenuContentPart);
    protected readonly positioner = "isolate z-50 outline-none";
}

/** Content — the floating box (`popup.content`), under the InputGroup, aligned to its start, 4px away. */
@Directive({
    selector: "[fuiAutocompleteVirtualContent]",
    providers: [
        {
            provide: MenuContentPart,
            useExisting: forwardRef(() => AutocompleteVirtualContent),
        },
    ],
})
export class AutocompleteVirtualContent extends MenuContentPart {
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
    protected readonly frame = AutocompleteVirtualFrame;
}

/**
 * List — the virtual list (Fragiola Primitives' Autocomplete List), a
 * column: `rows()` are the matching suggestions' rows to render
 * (`#list="fuiAutocompleteVirtualList"`). `itemSize`, `measure`,
 * `overscan`, `loading` and `(loadMore)` are the primitive's.
 */
@Directive({
    selector: "[fuiAutocompleteVirtualList]",
    exportAs: "fuiAutocompleteVirtualList",
    hostDirectives: [
        {
            directive: AutocompleteVirtualListPrimitive,
            inputs: ["itemSize", "measure", "overscan", "loading"],
            outputs: ["loadMore"],
        },
    ],
    host: { "data-slot": "autocomplete-list" },
})
export class AutocompleteVirtualList extends AutocompleteVirtualPart {
    readonly #list = inject(AutocompleteVirtualListPrimitive);
    protected readonly own = "flex flex-col gap-1";
    /** The rows to render: `@for (row of list.rows(); track row.index)`. */
    readonly rows = () => this.#list.rows();
}

/** Item — a suggestion bound to its row (`[row]`), a menu item (`menu.item`): nothing is selected. */
@Directive({
    selector: "[fuiAutocompleteVirtualItem]",
    hostDirectives: [
        {
            directive: AutocompleteItemPrimitive,
            inputs: ["value", "disabled"],
        },
        {
            directive: AutocompleteVirtualRow,
            inputs: ["autocompleteVirtualRow: row"],
        },
    ],
    host: { "data-slot": "autocomplete-item" },
})
export class AutocompleteVirtualItem extends AutocompleteVirtualPart {
    protected readonly own = menu.item();
}

/** Empty — what shows when nothing matches, in secondary text (a live region, hidden while empty). */
@Directive({
    selector: "[fuiAutocompleteVirtualEmpty]",
    hostDirectives: [AutocompleteEmptyPrimitive],
    host: { "data-slot": "autocomplete-empty" },
})
export class AutocompleteVirtualEmpty extends AutocompleteVirtualPart {
    protected readonly own = "p-2 text-sm text-palette-accent/85 empty:hidden";
}

/** Status — a polite live region for the consumer's text, visually hidden. */
@Directive({
    selector: "[fuiAutocompleteVirtualStatus]",
    hostDirectives: [AutocompleteStatusPrimitive],
    host: { "data-slot": "autocomplete-status" },
})
export class AutocompleteVirtualStatus extends AutocompleteVirtualPart {
    protected readonly own = "sr-only";
}

/** Autocomplete Virtual's directives and components, for a component's `imports`. */
export const AUTOCOMPLETE_VIRTUAL = [
    AutocompleteVirtualRoot,
    AutocompleteVirtualInputGroup,
    AutocompleteVirtualInput,
    AutocompleteVirtualTrigger,
    AutocompleteVirtualClear,
    AutocompleteVirtualContent,
    AutocompleteVirtualList,
    AutocompleteVirtualItem,
    AutocompleteVirtualEmpty,
    AutocompleteVirtualStatus,
] as const;
