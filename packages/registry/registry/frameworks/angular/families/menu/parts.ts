import { booleanAttribute, computed, Directive, input } from "@angular/core";
import { menu } from "#/families/menu";
import { popup } from "#/families/popup";
import { POSITIONER_DEFAULTS, TemplatePart } from "#/lib/base";
import { cn } from "#/lib/cn";

// Menu parts, in Angular (React's: families/menu/parts.tsx, which says why
// the parts are shared through a factory). React's `createMenuParts(P)`
// returns components built over a menu namespace (Menu or ContextMenu).
// Angular compiles its directives ahead of time, and a decorated class must
// sit at a module's top level, so a function cannot return directives: the
// factory is this file's part classes instead. Each holds a part's look (its
// `data-slot`, its family member, `inset`, the consumer's `class` merged with
// cn()), and an item declares one directive per part, extending it, with its
// own namespace's primitive in `hostDirectives` (dropdown-menu's
// `DropdownMenuItem extends MenuItemPart`, over Menu's `MenuItem`), so each
// component still inherits its own namespace's behaviour.
//
// The parts that render markup of their own (an item's indicator, the
// submenu trigger's chevron, the Content's portal, positioner and popup) are
// components; their templates are written here, once, from the namespace's
// selector prefix (`menuTemplates("menu")`, `menuTemplates("contextMenu")`).
//
// Content is a directive on the consumer's `<ng-template>`, as an Angular
// overlay's content is: the items are created when the menu opens, inside
// the popup, as React mounts them, and never while it is closed.
//
//   <ng-template fuiDropdownMenuContent [class]="'w-56'">
//       <div fuiDropdownMenuItem>Profile</div>
//   </ng-template>

/** What a consumer's `class` may be: what cn() takes. */
export type ClassValue = Parameters<typeof cn>[number];

type Side = "top" | "bottom" | "left" | "right" | "inline-start" | "inline-end";
type Align = "start" | "center" | "end";

/** Where a Content opens, against its trigger. */
export type MenuPlacement = {
    side?: Side;
    align?: Align;
    sideOffset?: number;
    alignOffset?: number;
};

/** The inputs each primitive part forwards, by part. */
export const MENU_INPUTS = {
    item: ["disabled", "label", "closeOnClick"],
    checkboxItem: [
        "checked",
        "defaultChecked",
        "disabled",
        "label",
        "closeOnClick",
    ],
    checkboxItemOutputs: ["checkedChange", "checkedChangeDetails"],
    radioGroup: ["value", "defaultValue", "disabled"],
    radioGroupOutputs: ["valueChange", "valueChangeDetails"],
    radioItem: ["value", "disabled", "label", "closeOnClick"],
    groupLabel: ["id"],
    submenuRoot: ["open", "defaultOpen", "loopFocus", "modal"],
    submenuTrigger: ["disabled", "label", "openOnHover", "delay"],
    rootOutputs: ["openChange", "openChangeDetails", "openChangeComplete"],
};

/** A styled part: the consumer's `class` merged with the part's own. */
@Directive({ host: { "[class]": "classes()" } })
export abstract class MenuStyledPart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected abstract readonly own: ClassValue;
    protected readonly classes = computed(() => cn(this.own, this.userClass()));
}

/** A part that may be inset (`data-inset`, as React writes it: present only when set). */
@Directive({ host: { "[attr.data-inset]": "inset() || null" } })
export abstract class MenuInsetPart extends MenuStyledPart {
    readonly inset = input(false, { transform: booleanAttribute });
}

/** Item — an action. */
@Directive({ host: { "data-slot": "menu-item" } })
export abstract class MenuItemPart extends MenuInsetPart {
    protected readonly own: ClassValue = menu.item();
}

/** SelectableItem — an item with room for a check at its end. */
@Directive({ host: { "data-slot": "menu-item" } })
export abstract class MenuSelectableItemPart extends MenuInsetPart {
    protected readonly own: ClassValue = menu.selectableItem();
}

/** CheckboxItem and RadioItem: a selectable item with its indicator (a component). */
@Directive({ host: { "data-slot": "menu-item" } })
export abstract class MenuCheckableItemPart extends MenuInsetPart {
    protected readonly own: ClassValue = menu.selectableItem();
    protected readonly indicator = menu.itemIndicator();
}

/** Label — a group's label. */
@Directive({ host: { "data-slot": "menu-label" } })
export abstract class MenuLabelPart extends MenuInsetPart {
    protected readonly own: ClassValue = menu.label();
}

/** Separator — a line between groups. */
@Directive({ host: { "data-slot": "menu-separator" } })
export abstract class MenuSeparatorPart extends MenuStyledPart {
    protected readonly own: ClassValue = menu.separator();
}

/** Group — groups items, unstyled. */
@Directive({ host: { "data-slot": "menu-group" } })
export abstract class MenuGroupPart {}

/** RadioGroup — holds its RadioItems' value, unstyled. */
@Directive({ host: { "data-slot": "menu-radio-group" } })
export abstract class MenuRadioGroupPart {}

/** Shortcut — a key hint at an item's end, no primitive. */
@Directive({ host: { "data-slot": "menu-shortcut" } })
export abstract class MenuShortcutPart extends MenuStyledPart {
    protected readonly own: ClassValue = menu.shortcut();
}

/** SubTrigger — opens a submenu, a chevron at its end (a component). */
@Directive({ host: { "data-slot": "menu-sub-trigger" } })
export abstract class MenuSubTriggerPart extends MenuInsetPart {
    protected readonly own: ClassValue = menu.subTrigger();
}

/**
 * Content — the portal, the positioner and the popup, around the
 * consumer's `<ng-template>`. The item's directive extends it with its
 * placement defaults, provides itself as MenuContentPart and names the
 * component that renders the frame (`frame`), which injects it.
 */
@Directive()
export abstract class MenuContentPart extends TemplatePart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    readonly side = input<Side | undefined>(undefined);
    readonly align = input<Align | undefined>(undefined);
    readonly sideOffset = input<number | undefined>(undefined);
    readonly alignOffset = input<number | undefined>(undefined);
    /** The item's placement where the consumer gives none. */
    protected readonly defaults: MenuPlacement = {};
    readonly placement = computed<MenuPlacement>(() => ({
        side: this.side() ?? this.defaults.side,
        align: this.align() ?? this.defaults.align,
        sideOffset: this.sideOffset() ?? this.defaults.sideOffset,
        alignOffset: this.alignOffset() ?? this.defaults.alignOffset,
    }));
    /** The popup's `data-slot` (React's Content takes the item's own). */
    readonly marks: { "data-slot": string } = { "data-slot": "menu-content" };
    readonly collisionPadding = POSITIONER_DEFAULTS.collisionPadding;
    /** Classes the item adds to the popup's, under the consumer's. */
    protected readonly extra: ClassValue = "";
    readonly classes = computed(() =>
        cn(popup.content(), this.extra, this.userClass()),
    );
}

/** SubContent — a submenu's Content, at the end side of its SubTrigger. */
@Directive()
export abstract class MenuSubContentPart extends MenuContentPart {
    override readonly marks = { "data-slot": "menu-sub-content" };
}

/**
 * The templates of the parts that render markup, for a namespace's
 * directives (`menu` → `menuCheckboxItemIndicator`, `menuPortal`, …). The
 * Content's frame reads its part as `content`
 * (`inject(MenuContentPart)`).
 */
export function menuTemplates(prefix: string) {
    return {
        checkboxItem: `<span [class]="indicator" data-slot="menu-item-indicator"><span *${prefix}CheckboxItemIndicator><svg lucideCheck></svg></span></span><ng-content />`,
        radioItem: `<span [class]="indicator" data-slot="menu-item-indicator"><span *${prefix}RadioItemIndicator><svg lucideCheck></svg></span></span><ng-content />`,
        subTrigger: `<ng-content /><svg lucideChevronRight class="ms-auto rtl:rotate-180"></svg>`,
        content: `<ng-container *${prefix}Portal><div ${prefix}Positioner class="isolate z-50 outline-none" [collisionPadding]="content.collisionPadding" [side]="content.placement().side" [align]="content.placement().align" [sideOffset]="content.placement().sideOffset" [alignOffset]="content.placement().alignOffset"><div ${prefix}Popup [attr.data-slot]="content.marks['data-slot']" [class]="content.classes()"><ng-container [ngTemplateOutlet]="content.template" /></div></div></ng-container>`,
    };
}
