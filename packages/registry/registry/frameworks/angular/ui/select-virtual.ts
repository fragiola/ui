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
    type SelectItemData,
    SelectItemIndicator,
    SelectItem as SelectItemPrimitive,
    SelectItemText,
    SelectPopup,
    SelectPortal,
    SelectPositioner,
    SelectRoot as SelectRootPrimitive,
    SelectTrigger as SelectTriggerPrimitive,
    SelectValue as SelectValuePrimitive,
    SelectVirtualList as SelectVirtualListPrimitive,
    SelectVirtualRow,
} from "@fragiola/primitives-angular/select-virtual";
import { LucideCheck, LucideChevronDown } from "@lucide/angular";
import { field } from "#/families/field";
import { menu } from "#/families/menu";
import {
    type ClassValue,
    MenuContentPart,
    type MenuPlacement,
} from "#/families/menu/parts";
import { popup } from "#/families/popup";
import { cn } from "#/lib/cn";

// Select Virtual — a Select of thousands of items that renders only the
// options in view, in Angular (React's: ui/select-virtual.tsx; spec/
// virtual-lists.md): the keys and the typeahead reach every item, the
// highlighted option stays rendered and scrolls into view, and each option
// carries its place in the set.
//
// Primitives-backed, Select's twin: the same family members in the same
// places (the trigger `field.row`, the popup `popup.content`, an option
// `menu.selectableItem` with `menu.itemIndicator`). The Root takes `items`
// (`{ value, label, disabled? }`: every item, the labels known while
// closed). The List renders its rows (`rows()`, through `exportAs`), each a
// SelectVirtual.Item bound to its row (`[row]`): Fragiola Primitives' row
// directive marks it (`aria-setsize`, `aria-posinset`, `data-index`, its
// room as margins). A virtual list is flat (no groups). The Content's
// classes are bound (`[class]`): Angular hands a template's static `class`
// to no directive.
//
//   <ng-container fuiSelectVirtualRoot [items]="products" name="product">
//     <button fuiSelectVirtualTrigger>
//       <span fuiSelectVirtualValue placeholder="Select a product"></span>
//     </button>
//     <ng-template fuiSelectVirtualContent [class]="'max-h-80'">
//       <div fuiSelectVirtualList #list="fuiSelectVirtualList">
//         @for (row of list.rows(); track row.index) {
//           <div fuiSelectVirtualItem [row]="row" [value]="row.item.value">{{ row.item.label }}</div>
//         }
//       </div>
//     </ng-template>
//   </ng-container>

export type { SelectItemData };

/** A part's own classes, merged with the consumer's `class`. */
@Directive({ host: { "[class]": "classes()" } })
abstract class SelectVirtualPart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected abstract readonly own: ClassValue;
    protected readonly classes = computed(() => cn(this.own, this.userClass()));
}

/** Root — Fragiola Primitives' Select Root: `items`, `[(value)]`, `[(open)]`. It renders no element. */
@Directive({
    selector: "[fuiSelectVirtualRoot]",
    hostDirectives: [
        {
            directive: SelectRootPrimitive,
            inputs: [
                "open",
                "defaultOpen",
                "value",
                "defaultValue",
                "items",
                "name",
                "required",
                "disabled",
                "modal",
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
    host: { "data-slot": "select" },
})
export class SelectVirtualRoot {}

/** Value — the chosen item's label, or the `placeholder` in secondary text. */
@Directive({
    selector: "[fuiSelectVirtualValue]",
    hostDirectives: [
        { directive: SelectValuePrimitive, inputs: ["placeholder"] },
    ],
    host: { "data-slot": "select-value" },
})
export class SelectVirtualValue extends SelectVirtualPart {
    protected readonly own =
        "text-sm text-palette-accent data-placeholder:text-palette-accent/85";
}

/** Trigger — the consumer's button, a field row with the chevron at its end. */
@Component({
    selector: "[fuiSelectVirtualTrigger]",
    imports: [LucideChevronDown],
    hostDirectives: [SelectTriggerPrimitive],
    host: { "data-slot": "select-trigger" },
    template: `<ng-content /><svg lucideChevronDown [class]="chevron"></svg>`,
})
export class SelectVirtualTrigger extends SelectVirtualPart {
    protected readonly own = cn(
        field.row(),
        "field-control flex-row items-center justify-between px-3 py-2",
    );
    protected readonly chevron = "size-icon text-palette-accent/85";
}

/** The portal, positioner and popup of a Content; the List is the consumer's. */
@Component({
    selector: "fui-select-virtual-frame",
    imports: [SelectPortal, SelectPositioner, SelectPopup, NgTemplateOutlet],
    host: { class: "contents" },
    template: `<ng-container *selectPortal><div selectPositioner [class]="positioner" [collisionPadding]="content.collisionPadding" [side]="content.placement().side" [align]="content.placement().align" [sideOffset]="content.placement().sideOffset" [alignOffset]="content.placement().alignOffset"><div selectPopup [attr.data-slot]="content.marks['data-slot']" [class]="content.classes()"><ng-container [ngTemplateOutlet]="content.template" /></div></div></ng-container>`,
})
class SelectVirtualFrame {
    protected readonly content = inject(MenuContentPart);
    protected readonly positioner = "isolate z-50 outline-none";
}

/**
 * Content — the floating box (`popup.content`), below the trigger, aligned
 * to its start, 4px away. It is the List's scroll container (`max-h-80`).
 */
@Directive({
    selector: "[fuiSelectVirtualContent]",
    providers: [
        {
            provide: MenuContentPart,
            useExisting: forwardRef(() => SelectVirtualContent),
        },
    ],
})
export class SelectVirtualContent extends MenuContentPart {
    protected override readonly defaults: MenuPlacement = {
        align: "start",
        alignOffset: 0,
        side: "bottom",
        sideOffset: 4,
    };
    override readonly marks = { "data-slot": "select-content" };
    override readonly classes = computed(() =>
        cn(popup.content(), this.userClass()),
    );
    protected readonly frame = SelectVirtualFrame;
}

/**
 * List — the virtual list (Fragiola Primitives' Select List), a column:
 * `rows()` are the rows to render (`#list="fuiSelectVirtualList"`).
 * `itemSize`, `measure`, `overscan`, `loading` and `(loadMore)` are the
 * primitive's.
 */
@Directive({
    selector: "[fuiSelectVirtualList]",
    exportAs: "fuiSelectVirtualList",
    hostDirectives: [
        {
            directive: SelectVirtualListPrimitive,
            inputs: ["itemSize", "measure", "overscan", "loading"],
            outputs: ["loadMore"],
        },
    ],
    host: { "data-slot": "select-list" },
})
export class SelectVirtualList extends SelectVirtualPart {
    readonly #list = inject(SelectVirtualListPrimitive);
    protected readonly own = "flex flex-col";
    /** The rows to render: `@for (row of list.rows(); track row.index)`. */
    readonly rows = () => this.#list.rows();
}

/**
 * Item — an option of the list, bound to its row (`[row]`), with room for
 * its check (`menu.selectableItem`), the check shown while chosen.
 */
@Component({
    selector: "[fuiSelectVirtualItem]",
    imports: [SelectItemIndicator, SelectItemText, LucideCheck],
    hostDirectives: [
        {
            directive: SelectItemPrimitive,
            inputs: ["value", "label", "disabled"],
        },
        { directive: SelectVirtualRow, inputs: ["selectVirtualRow: row"] },
    ],
    host: { "data-slot": "select-item" },
    template: `<span *selectItemIndicator [class]="indicator" data-slot="select-item-indicator"><svg lucideCheck></svg></span><span selectItemText><ng-content /></span>`,
})
export class SelectVirtualItem extends SelectVirtualPart {
    protected readonly own = menu.selectableItem();
    protected readonly indicator = menu.itemIndicator();
}

/** Select Virtual's directives and components, for a component's `imports`. */
export const SELECT_VIRTUAL = [
    SelectVirtualRoot,
    SelectVirtualTrigger,
    SelectVirtualValue,
    SelectVirtualContent,
    SelectVirtualList,
    SelectVirtualItem,
] as const;
