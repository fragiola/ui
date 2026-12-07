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
    SelectGroupLabel,
    SelectGroup as SelectGroupPrimitive,
    SelectItemIndicator,
    SelectItem as SelectItemPrimitive,
    SelectItemText,
    SelectList,
    SelectPopup,
    SelectPortal,
    SelectPositioner,
    SelectRoot as SelectRootPrimitive,
    SelectSeparator as SelectSeparatorPrimitive,
    SelectTrigger as SelectTriggerPrimitive,
    SelectValue as SelectValuePrimitive,
} from "@fragiola/primitives-angular/select";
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

// Select — the recombination test, in Angular (React's: ui/select.tsx on the
// Fragiola Primitives base). It is field + popup + menu and declares no new
// style: Trigger is `field.row`, Content `popup.content`, Item
// `menu.selectableItem` with `menu.itemIndicator`, Label `menu.label`,
// Separator `menu.separator`. Each part is a directive on the consumer's
// element over Fragiola Primitives' Select.
//
//   <ng-container fuiSelectRoot [items]="timezones" defaultValue="pst">   renders no element
//     <button fuiSelectTrigger>
//       <span fuiSelectValue placeholder="Select a timezone"></span>     the chosen item's label
//     </button>
//     <ng-template fuiSelectContent>                                   created when the list opens
//       <div fuiSelectGroup>
//         <div fuiSelectLabel>Americas</div>
//         <div fuiSelectItem value="pst">Pacific (PST)</div>
//       </div>
//       <div fuiSelectSeparator></div>
//     </ng-template>
//   </ng-container>
//
// `items` is the list Fragiola Primitives takes (`{ value, label }`): the
// Value shows the chosen item's label while the list is closed. React's
// Root also takes a map of value to label, as Base UI does; a directive
// forwards its primitive's inputs as they are (hostDirectives), so Angular,
// on Fragiola Primitives only, takes the list.

/** A part's own classes, merged with the consumer's `class`. */
@Directive({ host: { "[class]": "classes()" } })
abstract class SelectPart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected abstract readonly own: ClassValue;
    protected readonly classes = computed(() => cn(this.own, this.userClass()));
}

/** Root — holds the select's state (`[(value)]`, `[(open)]`, `items`). It renders no element. */
@Directive({
    selector: "[fuiSelectRoot]",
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
export class SelectRoot {}

/** Value — the chosen item's label, or the `placeholder` in secondary text. */
@Directive({
    selector: "[fuiSelectValue]",
    hostDirectives: [
        { directive: SelectValuePrimitive, inputs: ["placeholder"] },
    ],
    host: { "data-slot": "select-value" },
})
export class SelectValue extends SelectPart {
    protected readonly own =
        "text-sm text-palette-accent data-placeholder:text-palette-accent/85";
}

/**
 * Trigger — the consumer's button: it IS a field row (the box from
 * `field.row`, the layout its own), the chevron at its end.
 */
@Component({
    selector: "[fuiSelectTrigger]",
    imports: [LucideChevronDown],
    hostDirectives: [SelectTriggerPrimitive],
    host: { "data-slot": "select-trigger" },
    template: `<ng-content /><svg lucideChevronDown [class]="chevron"></svg>`,
})
export class SelectTrigger extends SelectPart {
    protected readonly own = cn(
        field.row(),
        "field-control flex-row items-center justify-between px-3 py-2",
    );
    protected readonly chevron = "size-icon text-palette-accent/85";
}

/**
 * The portal, positioner and popup of a Content. Fragiola Primitives'
 * listbox is a List inside the Popup: the frame wraps the items in one, a
 * block that changes no layout.
 */
@Component({
    selector: "fui-select-frame",
    imports: [
        SelectPortal,
        SelectPositioner,
        SelectPopup,
        SelectList,
        NgTemplateOutlet,
    ],
    host: { class: "contents" },
    template: `<ng-container *selectPortal><div selectPositioner [class]="positioner" [collisionPadding]="content.collisionPadding" [side]="content.placement().side" [align]="content.placement().align" [sideOffset]="content.placement().sideOffset" [alignOffset]="content.placement().alignOffset"><div selectPopup [attr.data-slot]="content.marks['data-slot']" [class]="content.classes()"><div selectList><ng-container [ngTemplateOutlet]="content.template" /></div></div></div></ng-container>`,
})
class SelectFrame {
    protected readonly content = inject(MenuContentPart);
    protected readonly positioner = "isolate z-50 outline-none";
}

/** Content — the floating box (`popup.content`), below the trigger, aligned to its start, 4px away. */
@Directive({
    selector: "[fuiSelectContent]",
    providers: [
        {
            provide: MenuContentPart,
            useExisting: forwardRef(() => SelectContent),
        },
    ],
})
export class SelectContent extends MenuContentPart {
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
    protected readonly frame = SelectFrame;
}

/** Item — the option with room for its check (`menu.selectableItem`), the check shown while chosen. */
@Component({
    selector: "[fuiSelectItem]",
    imports: [SelectItemIndicator, SelectItemText, LucideCheck],
    hostDirectives: [
        {
            directive: SelectItemPrimitive,
            inputs: ["value", "label", "disabled"],
        },
    ],
    host: { "data-slot": "select-item" },
    template: `<span *selectItemIndicator [class]="indicator" data-slot="select-item-indicator"><svg lucideCheck></svg></span><span selectItemText><ng-content /></span>`,
})
export class SelectItem extends SelectPart {
    protected readonly own = menu.selectableItem();
    protected readonly indicator = menu.itemIndicator();
}

/** Group — groups items, named by its Label; unstyled. */
@Directive({
    selector: "[fuiSelectGroup]",
    hostDirectives: [SelectGroupPrimitive],
    host: { "data-slot": "select-group" },
})
export class SelectGroup {}

/** Label — a group's label (`menu.label`). */
@Directive({
    selector: "[fuiSelectLabel]",
    hostDirectives: [{ directive: SelectGroupLabel, inputs: ["id"] }],
    host: { "data-slot": "select-label" },
})
export class SelectLabel extends SelectPart {
    protected readonly own = menu.label();
}

/** Separator — a line between groups (`menu.separator`). */
@Directive({
    selector: "[fuiSelectSeparator]",
    hostDirectives: [SelectSeparatorPrimitive],
    host: { "data-slot": "select-separator" },
})
export class SelectSeparator extends SelectPart {
    protected readonly own = menu.separator();
}

/** Select's directives and components, for a component's `imports`. */
export const SELECT = [
    SelectRoot,
    SelectTrigger,
    SelectValue,
    SelectContent,
    SelectItem,
    SelectGroup,
    SelectLabel,
    SelectSeparator,
] as const;
