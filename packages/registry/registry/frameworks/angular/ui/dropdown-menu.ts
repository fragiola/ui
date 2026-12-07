import { NgTemplateOutlet } from "@angular/common";
import { Component, Directive, forwardRef, inject } from "@angular/core";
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
import { LucideCheck, LucideChevronRight } from "@lucide/angular";
import {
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

// Dropdown Menu — a menu of actions triggered by a button, in Angular
// (React's: ui/dropdown-menu.tsx). It declares Root, Trigger, Content and
// SubContent with its own placement; every other part is the menu family's
// (families/menu/parts.ts) over Fragiola Primitives' Menu. Tone is a palette
// class from outside (`class="palette-danger"`), never a prop.
//
//   <ng-container fuiDropdownMenuRoot>              renders no element
//     <button fuiDropdownMenuTrigger fuiClickableButton variant="outline">Open</button>
//     <ng-template fuiDropdownMenuContent>          created when the menu opens
//       <div fuiDropdownMenuGroup>
//         <div fuiDropdownMenuLabel>My account</div>
//         <div fuiDropdownMenuItem>Profile <span fuiDropdownMenuShortcut>⇧⌘P</span></div>
//       </div>
//       <div fuiDropdownMenuSeparator></div>
//       <div fuiDropdownMenuCheckboxItem [(checked)]="notify">Email</div>
//       <ng-container fuiDropdownMenuSub>
//         <div fuiDropdownMenuSubTrigger>Theme</div>
//         <ng-template fuiDropdownMenuSubContent>
//           <div fuiDropdownMenuRadioGroup [(value)]="theme">
//             <div fuiDropdownMenuRadioItem value="light">Light</div>
//           </div>
//         </ng-template>
//       </ng-container>
//     </ng-template>
//   </ng-container>

const templates = menuTemplates("menu");

/** Root — holds the menu's state (`[(open)]`, `modal`, `handle`). It renders no element. */
@Directive({
    selector: "[fuiDropdownMenuRoot]",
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
    host: { "data-slot": "dropdown-menu" },
})
export class DropdownMenuRoot {}

/** Trigger — the consumer's button (`fuiClickableButton` beside it for the look). */
@Directive({
    selector: "[fuiDropdownMenuTrigger]",
    hostDirectives: [
        {
            directive: MenuTrigger,
            inputs: ["disabled", "handle", "payload", "id"],
        },
    ],
    host: { "data-slot": "dropdown-menu-trigger" },
})
export class DropdownMenuTrigger {}

/** The portal, positioner and popup of a Content or a SubContent. */
@Component({
    selector: "fui-dropdown-menu-frame",
    imports: [MenuPortal, MenuPositioner, MenuPopup, NgTemplateOutlet],
    host: { class: "contents" },
    template: templates.content,
})
class DropdownMenuFrame {
    protected readonly content = inject(MenuContentPart);
}

/**
 * Content — below the trigger, aligned to its start, 4px away; it scrolls
 * inside the room the positioner leaves (`--available-height`).
 */
@Directive({
    selector: "[fuiDropdownMenuContent]",
    providers: [
        {
            provide: MenuContentPart,
            useExisting: forwardRef(() => DropdownMenuContent),
        },
    ],
})
export class DropdownMenuContent extends MenuContentPart {
    protected override readonly defaults: MenuPlacement = {
        align: "start",
        alignOffset: 0,
        side: "bottom",
        sideOffset: 4,
    };
    override readonly marks = { "data-slot": "dropdown-menu-content" };
    protected override readonly extra =
        "max-h-(--available-height) origin-(--transform-origin) overflow-x-hidden overflow-y-auto outline-none data-closed:overflow-hidden";
    protected readonly frame = DropdownMenuFrame;
}

/** SubContent — a submenu's Content: at the end side of its SubTrigger, aligned with it. */
@Directive({
    selector: "[fuiDropdownMenuSubContent]",
    providers: [
        {
            provide: MenuContentPart,
            useExisting: forwardRef(() => DropdownMenuSubContent),
        },
    ],
})
export class DropdownMenuSubContent extends MenuSubContentPart {
    protected override readonly defaults: MenuPlacement = {
        align: "start",
        alignOffset: -3,
        side: "inline-end",
        sideOffset: 0,
    };
    override readonly marks = { "data-slot": "dropdown-menu-sub-content" };
    protected override readonly extra =
        "max-h-(--available-height) origin-(--transform-origin) overflow-x-hidden overflow-y-auto outline-none data-closed:overflow-hidden";
    protected readonly frame = DropdownMenuFrame;
}

/** Sub — a submenu's root, unstyled: it only groups its SubTrigger and SubContent. */
@Directive({
    selector: "[fuiDropdownMenuSub]",
    hostDirectives: [
        {
            directive: MenuRoot,
            inputs: MENU_INPUTS.submenuRoot,
            outputs: MENU_INPUTS.rootOutputs,
        },
    ],
    providers: [{ provide: MENU_SUBMENU, useValue: true }],
})
export class DropdownMenuSub {}

@Directive({
    selector: "[fuiDropdownMenuItem]",
    hostDirectives: [{ directive: MenuItem, inputs: MENU_INPUTS.item }],
})
export class DropdownMenuItem extends MenuItemPart {}

@Directive({
    selector: "[fuiDropdownMenuSelectableItem]",
    hostDirectives: [{ directive: MenuItem, inputs: MENU_INPUTS.item }],
})
export class DropdownMenuSelectableItem extends MenuSelectableItemPart {}

@Directive({
    selector: "[fuiDropdownMenuLabel]",
    hostDirectives: [
        { directive: MenuGroupLabel, inputs: MENU_INPUTS.groupLabel },
    ],
})
export class DropdownMenuLabel extends MenuLabelPart {}

@Directive({
    selector: "[fuiDropdownMenuSeparator]",
    hostDirectives: [MenuSeparator],
})
export class DropdownMenuSeparator extends MenuSeparatorPart {}

@Directive({
    selector: "[fuiDropdownMenuGroup]",
    hostDirectives: [MenuGroup],
})
export class DropdownMenuGroup extends MenuGroupPart {}

@Directive({ selector: "[fuiDropdownMenuShortcut]" })
export class DropdownMenuShortcut extends MenuShortcutPart {}

@Component({
    selector: "[fuiDropdownMenuCheckboxItem]",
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
export class DropdownMenuCheckboxItem extends MenuCheckableItemPart {}

@Directive({
    selector: "[fuiDropdownMenuRadioGroup]",
    hostDirectives: [
        {
            directive: MenuRadioGroup,
            inputs: MENU_INPUTS.radioGroup,
            outputs: MENU_INPUTS.radioGroupOutputs,
        },
    ],
})
export class DropdownMenuRadioGroup extends MenuRadioGroupPart {}

@Component({
    selector: "[fuiDropdownMenuRadioItem]",
    imports: [MenuRadioItemIndicator, LucideCheck],
    hostDirectives: [
        { directive: MenuRadioItem, inputs: MENU_INPUTS.radioItem },
    ],
    template: templates.radioItem,
})
export class DropdownMenuRadioItem extends MenuCheckableItemPart {}

@Component({
    selector: "[fuiDropdownMenuSubTrigger]",
    imports: [LucideChevronRight],
    hostDirectives: [
        { directive: MenuSubmenuTrigger, inputs: MENU_INPUTS.submenuTrigger },
    ],
    template: templates.subTrigger,
})
export class DropdownMenuSubTrigger extends MenuSubTriggerPart {}

/** Dropdown Menu's directives and components, for a component's `imports`. */
export const DROPDOWN_MENU = [
    DropdownMenuRoot,
    DropdownMenuTrigger,
    DropdownMenuContent,
    DropdownMenuSubContent,
    DropdownMenuSub,
    DropdownMenuItem,
    DropdownMenuSelectableItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuGroup,
    DropdownMenuShortcut,
    DropdownMenuCheckboxItem,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuSubTrigger,
] as const;
