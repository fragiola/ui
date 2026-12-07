import { NgTemplateOutlet } from "@angular/common";
import {
    Component,
    computed,
    Directive,
    type EmbeddedViewRef,
    inject,
    input,
    type OnDestroy,
    type OnInit,
    TemplateRef,
    ViewContainerRef,
} from "@angular/core";
import {
    ComboboxChip as ComboboxChipPrimitive,
    ComboboxChipRemove as ComboboxChipRemovePrimitive,
    ComboboxChips as ComboboxChipsPrimitive,
    ComboboxClear as ComboboxClearPrimitive,
    ComboboxEmpty as ComboboxEmptyPrimitive,
    ComboboxGroupLabel as ComboboxGroupLabelPrimitive,
    ComboboxGroup as ComboboxGroupPrimitive,
    ComboboxInputGroup as ComboboxInputGroupPrimitive,
    ComboboxInput as ComboboxInputPrimitive,
    ComboboxItemIndicator,
    ComboboxItem as ComboboxItemPrimitive,
    ComboboxList as ComboboxListPrimitive,
    ComboboxPopup,
    ComboboxPortal,
    ComboboxPositioner,
    ComboboxRoot as ComboboxRootPrimitive,
    ComboboxSeparator as ComboboxSeparatorPrimitive,
    ComboboxStatus as ComboboxStatusPrimitive,
    ComboboxTrigger as ComboboxTriggerPrimitive,
} from "@fragiola/primitives-angular/combobox";
import { LucideCheck, LucideChevronDown, LucideX } from "@lucide/angular";
import { clickable } from "#/atoms/clickable";
import { chip } from "#/families/chip";
import { field } from "#/families/field";
import { menu } from "#/families/menu";
import { popup } from "#/families/popup";
import { POSITIONER_DEFAULTS, TemplatePart } from "#/lib/base";
import { cn } from "#/lib/cn";

// Combobox — the second recombination test, in Angular (React's:
// ui/combobox.tsx, which says why it declares no style of its own): field +
// popup + menu + chip, over Fragiola Primitives' Combobox. Each part is a
// directive (or, when it renders markup of its own, a component) on the
// consumer's own element; the Root renders no element.
//
//   <div fuiFieldRoot>
//     <label fuiFieldLabel>Stack</label>
//     <ng-container fuiComboboxRoot [items]="frameworks" [(value)]="stack">
//       <div fuiComboboxInputGroup>
//         <input fuiComboboxInput placeholder="Search…" />
//         <span fuiComboboxClear></span>                 a button while there is a value
//         <button fuiComboboxTrigger></button>            the chevron
//       </div>
//       <ng-template fuiComboboxContent>                 created when the list opens
//         <div fuiComboboxList #list="fuiComboboxList">
//           @for (item of list.entries(); track $index) {
//             <div fuiComboboxItem [value]="item">{{ item.label }}</div>
//           }
//         </div>
//         <div fuiComboboxEmpty>No results.</div>
//       </ng-template>
//     </ng-container>
//   </div>
//
// React's List and Value take a function as children: here the List's
// matches are its `entries()`, through its exportAs, and the Value is an
// `<ng-template fuiComboboxValue let-value>` stamped with the selection
// (the chips of a `multiple` combobox, then the Input).

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

type Side = "top" | "bottom" | "left" | "right" | "inline-start" | "inline-end";
type Align = "start" | "center" | "end";

/** Text.Label's own classes (atoms/text), under the field's label. */
const TEXT_LABEL = "text-palette-accent text-sm font-medium block";

/** A part's own classes, merged with the consumer's `class`. */
@Directive()
abstract class ComboboxPart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected abstract readonly own: ClassValue;
    protected readonly classes = computed(() => cn(this.own, this.userClass()));
}

/**
 * A part rendered as a ghost, square, extra-small Clickable (Trigger,
 * Clear, ChipRemove), named by default; `variant` and `size` override the
 * look, an `aria-label` the name.
 */
@Directive()
abstract class ComboboxButtonPart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    readonly variant = input<"solid" | "ghost" | "outline" | "icon">("ghost");
    readonly size = input<"xs" | "sm" | "md">("xs");
    protected abstract readonly extra: ClassValue;
    protected abstract isDisabled(): boolean;
    protected readonly classes = computed(() =>
        cn(
            clickable({
                variant: this.variant(),
                size: this.size(),
                shape: "square",
                disabled: this.isDisabled() || undefined,
            }),
            this.extra,
            this.userClass(),
        ),
    );
}

/**
 * Root — holds the combobox's state (`[items]`, `[(value)]`, `multiple`,
 * `[(open)]`). It renders no element: `<ng-container fuiComboboxRoot>`.
 */
@Directive({
    selector: "[fuiComboboxRoot]",
    exportAs: "fuiComboboxRoot",
    hostDirectives: [
        {
            directive: ComboboxRootPrimitive,
            inputs: [
                "items",
                "filter",
                "limit",
                "locale",
                "multiple",
                "autoHighlight",
                "open",
                "defaultOpen",
                "value",
                "defaultValue",
                "inputValue",
                "defaultInputValue",
                "isItemEqualToValue",
                "itemToStringLabel",
                "itemToStringValue",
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
                "inputValueChange",
                "inputValueChangeDetails",
            ],
        },
    ],
    host: { "data-slot": "combobox" },
})
export class ComboboxRoot {
    readonly #root = inject(ComboboxRootPrimitive);
    /** The selected item (or `null`), or the selected items with `multiple`. */
    readonly value = this.#root.value;
    /** The Input's text. */
    readonly inputValue = this.#root.inputValue;
}

/**
 * Label — Text.Label with the field's label style, associated by the
 * consumer (`for`). Inside a Field, Field.Label names the input.
 */
@Directive({
    selector: "[fuiComboboxLabel]",
    host: { "data-slot": "combobox-label", "[class]": "classes()" },
})
export class ComboboxLabel extends ComboboxPart {
    protected readonly own = cn(TEXT_LABEL, field.label());
}

/** InputGroup — the field row (`field.row`) around the Input and its buttons; it anchors the list. */
@Directive({
    selector: "[fuiComboboxInputGroup]",
    hostDirectives: [ComboboxInputGroupPrimitive],
    host: { "data-slot": "combobox-input-group", "[class]": "classes()" },
})
export class ComboboxInputGroup extends ComboboxPart {
    protected readonly own = cn(
        field.row(),
        "flex-row items-center gap-1.5 px-3 py-2",
    );
}

/** Input — a field control: no box of its own, the `field-control` marker for the row's ring. */
@Directive({
    selector: "[fuiComboboxInput]",
    hostDirectives: [ComboboxInputPrimitive],
    host: { "data-slot": "combobox-input", "[class]": "classes()" },
})
export class ComboboxInput extends ComboboxPart {
    protected readonly own =
        "field-control min-w-0 flex-1 bg-transparent text-sm text-palette-accent outline-none placeholder:text-palette-accent/85";
}

/** Trigger — a ghost square Clickable with the chevron, named "Show options"; it toggles the list. */
@Component({
    selector: "[fuiComboboxTrigger]",
    imports: [LucideChevronDown],
    hostDirectives: [ComboboxTriggerPrimitive],
    host: {
        "data-slot": "combobox-trigger",
        "[attr.aria-label]": "ariaLabel()",
        "[class]": "classes()",
    },
    template: `<svg lucideChevronDown class="size-icon text-palette-accent/85"></svg>`,
})
export class ComboboxTrigger extends ComboboxButtonPart {
    readonly ariaLabel = input("Show options", { alias: "aria-label" });
    readonly #trigger = inject(ComboboxTriggerPrimitive);
    protected readonly extra = "";
    protected isDisabled(): boolean {
        return this.#trigger.state().disabled;
    }
}

/**
 * Clear — a ghost square Clickable with an ×, named "Clear". Fragiola
 * Primitives' Clear is structural (rendered only while there is a value),
 * so this part is a component on the consumer's element
 * (`<span fuiComboboxClear>`, its box left out) whose template holds the
 * button React renders.
 */
@Component({
    selector: "[fuiComboboxClear]",
    imports: [ComboboxClearPrimitive, LucideX],
    host: { class: "contents" },
    template: `<button *comboboxClear type="button" data-slot="combobox-clear" [attr.aria-label]="ariaLabel()" [class]="classes()"><svg lucideX class="size-icon"></svg></button>`,
})
export class ComboboxClear extends ComboboxButtonPart {
    readonly ariaLabel = input("Clear", { alias: "aria-label" });
    readonly #root = inject(ComboboxRootPrimitive);
    protected readonly extra = "";
    protected isDisabled(): boolean {
        return this.#root.isDisabled();
    }
}

/** The portal, positioner and popup of a Content. */
@Component({
    selector: "fui-combobox-frame",
    imports: [
        ComboboxPortal,
        ComboboxPositioner,
        ComboboxPopup,
        NgTemplateOutlet,
    ],
    host: { class: "contents" },
    template: `<ng-container *comboboxPortal><div comboboxPositioner [class]="content.positioner" [collisionPadding]="content.collisionPadding" [side]="content.side()" [align]="content.align()" [sideOffset]="content.sideOffset()" [alignOffset]="content.alignOffset()"><div comboboxPopup data-slot="combobox-content" [class]="content.classes()"><ng-container [ngTemplateOutlet]="content.template" /></div></div></ng-container>`,
})
class ComboboxFrame {
    protected readonly content = inject(ComboboxContent);
}

/**
 * Content — the portal, the positioner and the floating box
 * (`popup.content`), around the consumer's `<ng-template>`: below the
 * input, aligned to its start, 4px away. Its children are created when the
 * list opens.
 */
@Directive({ selector: "[fuiComboboxContent]" })
export class ComboboxContent extends TemplatePart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    readonly side = input<Side>("bottom");
    readonly align = input<Align>("start");
    readonly sideOffset = input(4);
    readonly alignOffset = input(0);
    readonly collisionPadding = POSITIONER_DEFAULTS.collisionPadding;
    readonly positioner = "isolate z-50 outline-none";
    readonly classes = computed(() => cn(popup.content(), this.userClass()));
    protected readonly frame = ComboboxFrame;
}

/** List — the listbox, a column; with the Root's `items`, its `entries()` are the matches. */
@Directive({
    selector: "[fuiComboboxList]",
    exportAs: "fuiComboboxList",
    hostDirectives: [ComboboxListPrimitive],
    host: { "data-slot": "combobox-list", "[class]": "classes()" },
})
export class ComboboxList extends ComboboxPart {
    /** The matching entries (with the Root's `items`): one Item each. */
    readonly entries = inject(ComboboxListPrimitive).entries;
    protected readonly own = "flex flex-col gap-1";
}

/** Item — an option (`menu.selectableItem`), with its check while selected. */
@Component({
    selector: "[fuiComboboxItem]",
    imports: [ComboboxItemIndicator, LucideCheck],
    hostDirectives: [
        { directive: ComboboxItemPrimitive, inputs: ["value", "disabled"] },
    ],
    host: { "data-slot": "combobox-item", "[class]": "classes()" },
    template: `<span *comboboxItemIndicator [class]="indicator" data-slot="combobox-item-indicator"><svg lucideCheck></svg></span><ng-content />`,
})
export class ComboboxItem extends ComboboxPart {
    protected readonly own = menu.selectableItem();
    protected readonly indicator = menu.itemIndicator();
}

/** Group — a group of items, a column, named by its GroupLabel. */
@Directive({
    selector: "[fuiComboboxGroup]",
    hostDirectives: [ComboboxGroupPrimitive],
    host: { "data-slot": "combobox-group", "[class]": "classes()" },
})
export class ComboboxGroup extends ComboboxPart {
    protected readonly own = "flex flex-col gap-1";
}

/** GroupLabel — a group's label (`menu.label`). */
@Directive({
    selector: "[fuiComboboxGroupLabel]",
    hostDirectives: [ComboboxGroupLabelPrimitive],
    host: { "data-slot": "combobox-group-label", "[class]": "classes()" },
})
export class ComboboxGroupLabel extends ComboboxPart {
    protected readonly own = menu.label();
}

/** Separator — a line between groups (`menu.separator`). */
@Directive({
    selector: "[fuiComboboxSeparator]",
    hostDirectives: [ComboboxSeparatorPrimitive],
    host: { "data-slot": "combobox-separator", "[class]": "classes()" },
})
export class ComboboxSeparator extends ComboboxPart {
    protected readonly own = menu.separator();
}

/** Empty — a polite live region; its content shows only while the list is empty. */
@Directive({
    selector: "[fuiComboboxEmpty]",
    hostDirectives: [ComboboxEmptyPrimitive],
    host: { "data-slot": "combobox-empty", "[class]": "classes()" },
})
export class ComboboxEmpty extends ComboboxPart {
    protected readonly own = "p-2 text-sm text-palette-accent/85";
}

/** Status — a polite live region for the consumer's text, visually hidden. */
@Directive({
    selector: "[fuiComboboxStatus]",
    hostDirectives: [ComboboxStatusPrimitive],
    host: { "data-slot": "combobox-status", "[class]": "classes()" },
})
export class ComboboxStatus extends ComboboxPart {
    protected readonly own = "sr-only";
}

/** What a Value's template is stamped with: the selection. */
type ComboboxValueContext = { $implicit: unknown };

/**
 * Value — the selection, rendered by the consumer's
 * `<ng-template fuiComboboxValue let-value>` (React's function children):
 * with `multiple`, the chips and the Input. It renders no element of its
 * own, so it takes no class.
 */
@Directive({
    selector: "[fuiComboboxValue]",
    host: { "data-slot": "combobox-value" },
})
export class ComboboxValue implements OnInit, OnDestroy {
    readonly #template = inject<TemplateRef<ComboboxValueContext>>(TemplateRef);
    readonly #container = inject(ViewContainerRef);
    readonly #root = inject(ComboboxRootPrimitive);
    #view?: EmbeddedViewRef<ComboboxValueContext>;

    static ngTemplateContextGuard(
        _directive: ComboboxValue,
        context: unknown,
    ): context is ComboboxValueContext {
        return context !== null;
    }

    ngOnInit(): void {
        const root = this.#root;
        // The view is created once; it reads the selection as a signal, so
        // a change re-renders the chips and keeps the Input (and its focus).
        this.#view = this.#container.createEmbeddedView(this.#template, {
            get $implicit() {
                return root.value();
            },
        });
    }

    ngOnDestroy(): void {
        this.#view?.destroy();
    }
}

/** Chips — `multiple`: a wrapping row of the chips (`chip.group`) and the Input. */
@Directive({
    selector: "[fuiComboboxChips]",
    hostDirectives: [ComboboxChipsPrimitive],
    host: { "data-slot": "combobox-chips", "[class]": "classes()" },
})
export class ComboboxChips extends ComboboxPart {
    protected readonly own = chip.group();
}

/** Chip — one value of a `multiple` combobox (`chip.item`), the same chip as a Tags Input's tag. */
@Directive({
    selector: "[fuiComboboxChip]",
    hostDirectives: [ComboboxChipPrimitive],
    host: { "data-slot": "combobox-chip", "[class]": "classes()" },
})
export class ComboboxChip extends ComboboxPart {
    protected readonly own = chip.item();
}

/** ChipRemove — a ghost square Clickable (`chip.remove`) with an ×, named "Remove"; name it by its chip. */
@Component({
    selector: "[fuiComboboxChipRemove]",
    imports: [LucideX],
    hostDirectives: [ComboboxChipRemovePrimitive],
    host: {
        "data-slot": "combobox-chip-remove",
        "[attr.aria-label]": "ariaLabel()",
        "[class]": "classes()",
    },
    template: `<svg lucideX class="size-icon-xs"></svg>`,
})
export class ComboboxChipRemove extends ComboboxButtonPart {
    readonly ariaLabel = input("Remove", { alias: "aria-label" });
    readonly #remove = inject(ComboboxChipRemovePrimitive);
    protected readonly extra = chip.remove();
    protected isDisabled(): boolean {
        return this.#remove.state().disabled;
    }
}

/** Combobox's directives and components, for a component's `imports`. */
export const COMBOBOX = [
    ComboboxRoot,
    ComboboxLabel,
    ComboboxInputGroup,
    ComboboxInput,
    ComboboxTrigger,
    ComboboxClear,
    ComboboxContent,
    ComboboxList,
    ComboboxItem,
    ComboboxGroup,
    ComboboxGroupLabel,
    ComboboxSeparator,
    ComboboxEmpty,
    ComboboxStatus,
    ComboboxValue,
    ComboboxChips,
    ComboboxChip,
    ComboboxChipRemove,
] as const;
