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
    ComboboxInputGroup as ComboboxInputGroupPrimitive,
    ComboboxInput as ComboboxInputPrimitive,
    ComboboxItemIndicator,
    ComboboxItem as ComboboxItemPrimitive,
    ComboboxPopup,
    ComboboxPortal,
    ComboboxPositioner,
    ComboboxRoot as ComboboxRootPrimitive,
    ComboboxStatus as ComboboxStatusPrimitive,
    ComboboxTrigger as ComboboxTriggerPrimitive,
    ComboboxVirtualList as ComboboxVirtualListPrimitive,
    ComboboxVirtualRow,
} from "@fragiola/primitives-angular/combobox-virtual";
import { LucideCheck, LucideChevronDown, LucideX } from "@lucide/angular";
import { clickable } from "#/atoms/clickable";
import { chip } from "#/families/chip";
import { field } from "#/families/field";
import { menu } from "#/families/menu";
import { popup } from "#/families/popup";
import { POSITIONER_DEFAULTS, TemplatePart } from "#/lib/base";
import { cn } from "#/lib/cn";

// Combobox Virtual — a Combobox over thousands of items that renders only
// the matching options in view, in Angular (React's:
// ui/combobox-virtual.tsx, which says which options stay rendered).
// Primitives-backed: Fragiola Primitives' Combobox on every base, its
// twin part for part, with the same family members in the same places
// (field + popup + menu + chip). The Root takes flat `items` (a virtual list
// has no groups). React's List calls its function for each match in view;
// here the List's `rows()` are the rows to render, through its exportAs, and
// each Item takes its `row`: the primitive marks it with its place in the
// set (`aria-setsize`, `aria-posinset`, `data-index`) and its room, and
// measures it.
//
//   <ng-container fuiComboboxVirtualRoot [items]="cities">
//     <div fuiComboboxVirtualInputGroup>
//       <input fuiComboboxVirtualInput aria-labelledby="city-label" />
//       <span fuiComboboxVirtualClear></span>
//       <button fuiComboboxVirtualTrigger></button>
//     </div>
//     <ng-template fuiComboboxVirtualContent [class]="'max-h-80'">  a template's class is bound
//       <div fuiComboboxVirtualEmpty>No city found.</div>
//       <div fuiComboboxVirtualList #list="fuiComboboxVirtualList">
//         @for (row of list.rows(); track row.index) {
//           <div fuiComboboxVirtualItem [row]="row" [value]="row.item">{{ row.item }}</div>
//         }
//       </div>
//     </ng-template>
//   </ng-container>

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

type Side = "top" | "bottom" | "left" | "right" | "inline-start" | "inline-end";
type Align = "start" | "center" | "end";

/** Text.Label's own classes (atoms/text), under the field's label. */
const TEXT_LABEL = "text-palette-accent text-sm font-medium block";

/** A part's own classes, merged with the consumer's `class`. */
@Directive()
abstract class ComboboxVirtualPart {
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
abstract class ComboboxVirtualButtonPart {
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
 * `[(open)]`). It renders no element: `<ng-container fuiComboboxVirtualRoot>`.
 */
@Directive({
    selector: "[fuiComboboxVirtualRoot]",
    exportAs: "fuiComboboxVirtualRoot",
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
export class ComboboxVirtualRoot {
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
    selector: "[fuiComboboxVirtualLabel]",
    host: { "data-slot": "combobox-label", "[class]": "classes()" },
})
export class ComboboxVirtualLabel extends ComboboxVirtualPart {
    protected readonly own = cn(TEXT_LABEL, field.label());
}

/** InputGroup — the field row (`field.row`) around the Input and its buttons; it anchors the list. */
@Directive({
    selector: "[fuiComboboxVirtualInputGroup]",
    hostDirectives: [ComboboxInputGroupPrimitive],
    host: { "data-slot": "combobox-input-group", "[class]": "classes()" },
})
export class ComboboxVirtualInputGroup extends ComboboxVirtualPart {
    protected readonly own = cn(
        field.row(),
        "flex-row items-center gap-1.5 px-3 py-2",
    );
}

/** Input — a field control: no box of its own, the `field-control` marker for the row's ring. */
@Directive({
    selector: "[fuiComboboxVirtualInput]",
    hostDirectives: [ComboboxInputPrimitive],
    host: { "data-slot": "combobox-input", "[class]": "classes()" },
})
export class ComboboxVirtualInput extends ComboboxVirtualPart {
    protected readonly own =
        "field-control min-w-0 flex-1 bg-transparent text-sm text-palette-accent outline-none placeholder:text-palette-accent/85";
}

/** Trigger — a ghost square Clickable with the chevron, named "Show options"; it toggles the list. */
@Component({
    selector: "[fuiComboboxVirtualTrigger]",
    imports: [LucideChevronDown],
    hostDirectives: [ComboboxTriggerPrimitive],
    host: {
        "data-slot": "combobox-trigger",
        "[attr.aria-label]": "ariaLabel()",
        "[class]": "classes()",
    },
    template: `<svg lucideChevronDown class="size-icon text-palette-accent/85"></svg>`,
})
export class ComboboxVirtualTrigger extends ComboboxVirtualButtonPart {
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
 * (`<span fuiComboboxVirtualClear>`, its box left out) whose template holds the
 * button React renders.
 */
@Component({
    selector: "[fuiComboboxVirtualClear]",
    imports: [ComboboxClearPrimitive, LucideX],
    host: { class: "contents" },
    template: `<button *comboboxClear type="button" data-slot="combobox-clear" [attr.aria-label]="ariaLabel()" [class]="classes()"><svg lucideX class="size-icon"></svg></button>`,
})
export class ComboboxVirtualClear extends ComboboxVirtualButtonPart {
    readonly ariaLabel = input("Clear", { alias: "aria-label" });
    readonly #root = inject(ComboboxRootPrimitive);
    protected readonly extra = "";
    protected isDisabled(): boolean {
        return this.#root.isDisabled();
    }
}

/** The portal, positioner and popup of a Content. */
@Component({
    selector: "fui-combobox-virtual-frame",
    imports: [
        ComboboxPortal,
        ComboboxPositioner,
        ComboboxPopup,
        NgTemplateOutlet,
    ],
    host: { class: "contents" },
    template: `<ng-container *comboboxPortal><div comboboxPositioner [class]="content.positioner" [collisionPadding]="content.collisionPadding" [side]="content.side()" [align]="content.align()" [sideOffset]="content.sideOffset()" [alignOffset]="content.alignOffset()"><div comboboxPopup data-slot="combobox-content" [class]="content.classes()"><ng-container [ngTemplateOutlet]="content.template" /></div></div></ng-container>`,
})
class ComboboxVirtualFrame {
    protected readonly content = inject(ComboboxVirtualContent);
}

/**
 * Content — the portal, the positioner and the floating box
 * (`popup.content`), around the consumer's `<ng-template>`: below the
 * input, aligned to its start, 4px away. Its children are created when the
 * list opens.
 */
@Directive({ selector: "[fuiComboboxVirtualContent]" })
export class ComboboxVirtualContent extends TemplatePart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    readonly side = input<Side>("bottom");
    readonly align = input<Align>("start");
    readonly sideOffset = input(4);
    readonly alignOffset = input(0);
    readonly collisionPadding = POSITIONER_DEFAULTS.collisionPadding;
    readonly positioner = "isolate z-50 outline-none";
    readonly classes = computed(() => cn(popup.content(), this.userClass()));
    protected readonly frame = ComboboxVirtualFrame;
}

/**
 * List — the virtual listbox, with the twin's List classes: a column (the
 * rows' room is their margin, the gap is read), the popup its scroll
 * container. Its `rows()` are the rows to render: one Item each.
 */
@Directive({
    selector: "[fuiComboboxVirtualList]",
    exportAs: "fuiComboboxVirtualList",
    hostDirectives: [
        {
            directive: ComboboxVirtualListPrimitive,
            inputs: ["itemSize", "measure", "overscan", "loading"],
            outputs: ["loadMore"],
        },
    ],
    host: { "data-slot": "combobox-list", "[class]": "classes()" },
})
export class ComboboxVirtualList extends ComboboxVirtualPart {
    /** The rows to render: `@for (row of list.rows(); track row.index)`. */
    readonly rows = inject(ComboboxVirtualListPrimitive).rows;
    protected readonly own = "flex flex-col gap-1";
}

/**
 * Item — an option (`menu.selectableItem`), with its check while selected;
 * its `row` (from the List's `rows()`) is the virtual row it renders, which
 * the primitive marks and measures.
 */
@Component({
    selector: "[fuiComboboxVirtualItem]",
    imports: [ComboboxItemIndicator, LucideCheck],
    hostDirectives: [
        { directive: ComboboxItemPrimitive, inputs: ["value", "disabled"] },
        { directive: ComboboxVirtualRow, inputs: ["comboboxVirtualRow: row"] },
    ],
    host: { "data-slot": "combobox-item", "[class]": "classes()" },
    template: `<span *comboboxItemIndicator [class]="indicator" data-slot="combobox-item-indicator"><svg lucideCheck></svg></span><ng-content />`,
})
export class ComboboxVirtualItem extends ComboboxVirtualPart {
    protected readonly own = menu.selectableItem();
    protected readonly indicator = menu.itemIndicator();
}

/** Empty — a polite live region; its content shows only while the list is empty. */
@Directive({
    selector: "[fuiComboboxVirtualEmpty]",
    hostDirectives: [ComboboxEmptyPrimitive],
    host: { "data-slot": "combobox-empty", "[class]": "classes()" },
})
export class ComboboxVirtualEmpty extends ComboboxVirtualPart {
    protected readonly own = "p-2 text-sm text-palette-accent/85";
}

/** Status — a polite live region for the consumer's text, visually hidden. */
@Directive({
    selector: "[fuiComboboxVirtualStatus]",
    hostDirectives: [ComboboxStatusPrimitive],
    host: { "data-slot": "combobox-status", "[class]": "classes()" },
})
export class ComboboxVirtualStatus extends ComboboxVirtualPart {
    protected readonly own = "sr-only";
}

/** What a Value's template is stamped with: the selection. */
type ComboboxVirtualValueContext = { $implicit: unknown };

/**
 * Value — the selection, rendered by the consumer's
 * `<ng-template fuiComboboxVirtualValue let-value>` (React's function children):
 * with `multiple`, the chips and the Input. It renders no element of its
 * own, so it takes no class.
 */
@Directive({
    selector: "[fuiComboboxVirtualValue]",
    host: { "data-slot": "combobox-value" },
})
export class ComboboxVirtualValue implements OnInit, OnDestroy {
    readonly #template =
        inject<TemplateRef<ComboboxVirtualValueContext>>(TemplateRef);
    readonly #container = inject(ViewContainerRef);
    readonly #root = inject(ComboboxRootPrimitive);
    #view?: EmbeddedViewRef<ComboboxVirtualValueContext>;

    static ngTemplateContextGuard(
        _directive: ComboboxVirtualValue,
        context: unknown,
    ): context is ComboboxVirtualValueContext {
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
    selector: "[fuiComboboxVirtualChips]",
    hostDirectives: [ComboboxChipsPrimitive],
    host: { "data-slot": "combobox-chips", "[class]": "classes()" },
})
export class ComboboxVirtualChips extends ComboboxVirtualPart {
    protected readonly own = chip.group();
}

/** Chip — one value of a `multiple` combobox (`chip.item`), the same chip as a Tags Input's tag. */
@Directive({
    selector: "[fuiComboboxVirtualChip]",
    hostDirectives: [ComboboxChipPrimitive],
    host: { "data-slot": "combobox-chip", "[class]": "classes()" },
})
export class ComboboxVirtualChip extends ComboboxVirtualPart {
    protected readonly own = chip.item();
}

/** ChipRemove — a ghost square Clickable (`chip.remove`) with an ×, named "Remove"; name it by its chip. */
@Component({
    selector: "[fuiComboboxVirtualChipRemove]",
    imports: [LucideX],
    hostDirectives: [ComboboxChipRemovePrimitive],
    host: {
        "data-slot": "combobox-chip-remove",
        "[attr.aria-label]": "ariaLabel()",
        "[class]": "classes()",
    },
    template: `<svg lucideX class="size-icon-xs"></svg>`,
})
export class ComboboxVirtualChipRemove extends ComboboxVirtualButtonPart {
    readonly ariaLabel = input("Remove", { alias: "aria-label" });
    readonly #remove = inject(ComboboxChipRemovePrimitive);
    protected readonly extra = chip.remove();
    protected isDisabled(): boolean {
        return this.#remove.state().disabled;
    }
}

/** Combobox Virtual's directives and components, for a component's `imports`. */
export const COMBOBOX_VIRTUAL = [
    ComboboxVirtualRoot,
    ComboboxVirtualLabel,
    ComboboxVirtualInputGroup,
    ComboboxVirtualInput,
    ComboboxVirtualTrigger,
    ComboboxVirtualClear,
    ComboboxVirtualContent,
    ComboboxVirtualList,
    ComboboxVirtualItem,
    ComboboxVirtualEmpty,
    ComboboxVirtualStatus,
    ComboboxVirtualValue,
    ComboboxVirtualChips,
    ComboboxVirtualChip,
    ComboboxVirtualChipRemove,
] as const;
