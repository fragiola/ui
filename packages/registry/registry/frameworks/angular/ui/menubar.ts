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
    MENU_SUBMENU,
    MenuCheckboxItem,
    MenuCheckboxItemIndicator,
    MenuGroup,
    MenuGroupLabel,
    MenuItem,
    MenuPopup,
    MenuPortal,
    MenuPositioner,
    MenuRadioGroup,
    MenuRadioItem,
    MenuRadioItemIndicator,
    MenuRoot,
    MenuSeparator,
    MenuSubmenuTrigger,
    MenuTrigger,
} from "@fragiola/primitives-angular/menu";
import { Menubar } from "@fragiola/primitives-angular/menubar";
import { LucideCheck, LucideChevronRight } from "@lucide/angular";
import { foundation } from "#/families/foundation";
import { menu } from "#/families/menu";
import {
    type ClassValue,
    MENU_INPUTS,
    MenuCheckableItemPart,
    MenuContentPart,
    MenuGroupPart,
    MenuItemPart,
    MenuLabelPart,
    type MenuPlacement,
    MenuRadioGroupPart,
    MenuSelectableItemPart,
    MenuSeparatorPart,
    MenuShortcutPart,
    MenuSubContentPart,
    MenuSubTriggerPart,
    menuTemplates,
} from "#/families/menu/parts";
import { cn } from "#/lib/cn";

// Menubar — an application's "File, Edit, View": a bar that is one tab stop,
// whose items each open a menu (the APG menubar), in Angular (React's:
// ui/menubar.tsx). The arrows move along the bar and, while a menu is open,
// from one menu to the next; hovering another item switches the open menu.
//
// Its menus are ordinary menus, so everything below a Trigger is the menu
// family's (families/menu/parts.ts) over Fragiola Primitives' Menu, as
// Dropdown Menu's are. What is the bar's own:
//   Root     a panel (`foundation.panel`) packing the items, 4px apart.
//   Menu     one menu of the bar (the primitive's Menu root).
//   Trigger  the bar's item: `menu.barItem`, lit by hover and by its open
//            menu.
//   Content  the family's Content; its side follows the bar's orientation
//            (below a horizontal bar, beside a vertical one).
//
//   <div fuiMenubarRoot aria-label="Document">
//     <ng-container fuiMenubarMenu>               renders no element
//       <button fuiMenubarTrigger>File</button>
//       <ng-template fuiMenubarContent>           created when the menu opens
//         <div fuiMenubarItem>New <span fuiMenubarShortcut>⌘N</span></div>
//         <ng-container fuiMenubarSub>
//           <div fuiMenubarSubTrigger>Share</div>
//           <ng-template fuiMenubarSubContent>…</ng-template>
//         </ng-container>
//       </ng-template>
//     </ng-container>
//   </div>

const templates = menuTemplates("menu");

/** Root — the bar: a panel packing its items, a column when `orientation="vertical"`. */
@Directive({
    selector: "[fuiMenubarRoot]",
    hostDirectives: [
        {
            directive: Menubar,
            inputs: ["orientation", "loopFocus", "modal", "disabled"],
        },
    ],
    host: { "data-slot": "menubar", "[class]": "classes()" },
})
export class MenubarRoot {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn(
            foundation.panel(),
            "flex w-fit items-center gap-1 p-1 data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch",
            this.userClass(),
        ),
    );
}

/** Menu — one menu of the bar (`[(open)]`). It renders no element. */
@Directive({
    selector: "[fuiMenubarMenu]",
    hostDirectives: [
        {
            directive: MenuRoot,
            inputs: [
                "open",
                "defaultOpen",
                "loopFocus",
                "modal",
                "handle",
                "triggerId",
                "defaultTriggerId",
            ],
            outputs: MENU_INPUTS.rootOutputs,
        },
    ],
    host: { "data-slot": "menubar-menu" },
})
export class MenubarMenu {}

/** Trigger — the bar's item (`menu.barItem`), lit by hover and by its open menu. */
@Directive({
    selector: "[fuiMenubarTrigger]",
    hostDirectives: [
        {
            directive: MenuTrigger,
            inputs: ["disabled", "handle", "payload", "id"],
        },
    ],
    host: { "data-slot": "menubar-trigger", "[class]": "classes()" },
})
export class MenubarTrigger {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn(menu.barItem(), this.userClass()),
    );
}

/** The portal, positioner and popup of a Content or a SubContent. */
@Component({
    selector: "fui-menubar-frame",
    imports: [MenuPortal, MenuPositioner, MenuPopup, NgTemplateOutlet],
    host: { class: "contents" },
    template: templates.content,
})
class MenubarFrame {
    protected readonly content = inject(MenuContentPart);
}

/**
 * Content — aligned to its trigger's start, 4px away; no side unless the
 * consumer gives one (the bar's orientation decides).
 */
@Directive({
    selector: "[fuiMenubarContent]",
    providers: [
        {
            provide: MenuContentPart,
            useExisting: forwardRef(() => MenubarContent),
        },
    ],
})
export class MenubarContent extends MenuContentPart {
    protected override readonly defaults: MenuPlacement = {
        align: "start",
        sideOffset: 4,
    };
    override readonly marks = { "data-slot": "menubar-content" };
    protected readonly frame = MenubarFrame;
}

/**
 * SubContent — a submenu opens on the inline end (the primitive's default),
 * so no side is given; aligned with its SubTrigger (-3px against the
 * popup's padding).
 */
@Directive({
    selector: "[fuiMenubarSubContent]",
    providers: [
        {
            provide: MenuContentPart,
            useExisting: forwardRef(() => MenubarSubContent),
        },
    ],
})
export class MenubarSubContent extends MenuSubContentPart {
    protected override readonly defaults: MenuPlacement = {
        align: "start",
        alignOffset: -3,
        sideOffset: 0,
    };
    override readonly marks = { "data-slot": "menubar-sub-content" };
    protected readonly frame = MenubarFrame;
}

/** Sub — a submenu's root, unstyled: it only groups its SubTrigger and SubContent. */
@Directive({
    selector: "[fuiMenubarSub]",
    hostDirectives: [
        {
            directive: MenuRoot,
            inputs: MENU_INPUTS.submenuRoot,
            outputs: MENU_INPUTS.rootOutputs,
        },
    ],
    providers: [{ provide: MENU_SUBMENU, useValue: true }],
})
export class MenubarSub {}

@Directive({
    selector: "[fuiMenubarItem]",
    hostDirectives: [{ directive: MenuItem, inputs: MENU_INPUTS.item }],
})
export class MenubarItem extends MenuItemPart {}

@Directive({
    selector: "[fuiMenubarSelectableItem]",
    hostDirectives: [{ directive: MenuItem, inputs: MENU_INPUTS.item }],
})
export class MenubarSelectableItem extends MenuSelectableItemPart {}

@Directive({
    selector: "[fuiMenubarLabel]",
    hostDirectives: [
        { directive: MenuGroupLabel, inputs: MENU_INPUTS.groupLabel },
    ],
})
export class MenubarLabel extends MenuLabelPart {}

@Directive({
    selector: "[fuiMenubarSeparator]",
    hostDirectives: [MenuSeparator],
})
export class MenubarSeparator extends MenuSeparatorPart {}

@Directive({
    selector: "[fuiMenubarGroup]",
    hostDirectives: [MenuGroup],
})
export class MenubarGroup extends MenuGroupPart {}

@Directive({ selector: "[fuiMenubarShortcut]" })
export class MenubarShortcut extends MenuShortcutPart {}

@Component({
    selector: "[fuiMenubarCheckboxItem]",
    imports: [MenuCheckboxItemIndicator, LucideCheck],
    hostDirectives: [
        {
            directive: MenuCheckboxItem,
            inputs: MENU_INPUTS.checkboxItem,
            outputs: MENU_INPUTS.checkboxItemOutputs,
        },
    ],
    template: templates.checkboxItem,
})
export class MenubarCheckboxItem extends MenuCheckableItemPart {}

@Directive({
    selector: "[fuiMenubarRadioGroup]",
    hostDirectives: [
        {
            directive: MenuRadioGroup,
            inputs: MENU_INPUTS.radioGroup,
            outputs: MENU_INPUTS.radioGroupOutputs,
        },
    ],
})
export class MenubarRadioGroup extends MenuRadioGroupPart {}

@Component({
    selector: "[fuiMenubarRadioItem]",
    imports: [MenuRadioItemIndicator, LucideCheck],
    hostDirectives: [
        { directive: MenuRadioItem, inputs: MENU_INPUTS.radioItem },
    ],
    template: templates.radioItem,
})
export class MenubarRadioItem extends MenuCheckableItemPart {}

@Component({
    selector: "[fuiMenubarSubTrigger]",
    imports: [LucideChevronRight],
    hostDirectives: [
        { directive: MenuSubmenuTrigger, inputs: MENU_INPUTS.submenuTrigger },
    ],
    template: templates.subTrigger,
})
export class MenubarSubTrigger extends MenuSubTriggerPart {}

/** Menubar's directives and components, for a component's `imports`. */
export const MENUBAR = [
    MenubarRoot,
    MenubarMenu,
    MenubarTrigger,
    MenubarContent,
    MenubarSubContent,
    MenubarSub,
    MenubarItem,
    MenubarSelectableItem,
    MenubarLabel,
    MenubarSeparator,
    MenubarGroup,
    MenubarShortcut,
    MenubarCheckboxItem,
    MenubarRadioGroup,
    MenubarRadioItem,
    MenubarSubTrigger,
] as const;
