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
    ContextMenuCheckboxItemIndicator,
    ContextMenuCheckboxItem as ContextMenuCheckboxItemPrimitive,
    ContextMenuGroupLabel,
    ContextMenuGroup as ContextMenuGroupPrimitive,
    ContextMenuItem as ContextMenuItemPrimitive,
    ContextMenuPopup,
    ContextMenuPortal,
    ContextMenuPositioner,
    ContextMenuRadioGroup as ContextMenuRadioGroupPrimitive,
    ContextMenuRadioItemIndicator,
    ContextMenuRadioItem as ContextMenuRadioItemPrimitive,
    ContextMenuRoot as ContextMenuRootPrimitive,
    ContextMenuSeparator as ContextMenuSeparatorPrimitive,
    ContextMenuSubmenuRoot,
    ContextMenuSubmenuTrigger,
    ContextMenuTrigger as ContextMenuTriggerPrimitive,
} from "@fragiola/primitives-angular/context-menu";
import { LucideCheck, LucideChevronRight } from "@lucide/angular";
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

// Context Menu — a menu opened from an area by right-click, long press or
// the keyboard (Shift+F10), in Angular (React's: ui/context-menu.tsx). It
// declares Root, Trigger, Content and SubContent; every other part is the
// menu family's (families/menu/parts.ts) over Fragiola Primitives'
// ContextMenu, as Dropdown Menu's are over Menu.
//
//   <ng-container fuiContextMenuRoot>              renders no element
//     <div fuiContextMenuTrigger class="…">Right-click here</div>
//     <ng-template fuiContextMenuContent>          created when the menu opens
//       <div fuiContextMenuItem>Open</div>
//       <div fuiContextMenuSeparator></div>
//       <ng-container fuiContextMenuSub>
//         <div fuiContextMenuSubTrigger>Share</div>
//         <ng-template fuiContextMenuSubContent>
//           <div fuiContextMenuItem>Copy link</div>
//         </ng-template>
//       </ng-container>
//       <div fuiContextMenuCheckboxItem [defaultChecked]="true">Offline</div>
//     </ng-template>
//   </ng-container>

const templates = menuTemplates("contextMenu");

/** Root — holds the menu's state (`[(open)]`, `modal`, `disabled`). It renders no element. */
@Directive({
    selector: "[fuiContextMenuRoot]",
    hostDirectives: [
        {
            directive: ContextMenuRootPrimitive,
            inputs: ["open", "defaultOpen", "loopFocus", "modal", "disabled"],
            outputs: MENU_INPUTS.rootOutputs,
        },
    ],
    host: { "data-slot": "context-menu" },
})
export class ContextMenuRoot {}

/**
 * Trigger — the area that opens the menu (any element of the consumer's).
 * select-none is behavioural (no text selection on right-click), not a
 * family's style.
 */
@Directive({
    selector: "[fuiContextMenuTrigger]",
    hostDirectives: [ContextMenuTriggerPrimitive],
    host: { "data-slot": "context-menu-trigger", "[class]": "classes()" },
})
export class ContextMenuTrigger {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn("select-none", this.userClass()),
    );
}

/** The portal, positioner and popup of a Content or a SubContent. */
@Component({
    selector: "fui-context-menu-frame",
    imports: [
        ContextMenuPortal,
        ContextMenuPositioner,
        ContextMenuPopup,
        NgTemplateOutlet,
    ],
    host: { class: "contents" },
    template: templates.content,
})
class ContextMenuFrame {
    protected readonly content = inject(MenuContentPart);
}

/** Content — at the pointer, opening towards the inline end, 4px along it. */
@Directive({
    selector: "[fuiContextMenuContent]",
    providers: [
        {
            provide: MenuContentPart,
            useExisting: forwardRef(() => ContextMenuContent),
        },
    ],
})
export class ContextMenuContent extends MenuContentPart {
    protected override readonly defaults: MenuPlacement = {
        align: "start",
        alignOffset: 4,
        side: "inline-end",
        sideOffset: 0,
    };
    override readonly marks = { "data-slot": "context-menu-content" };
    protected readonly frame = ContextMenuFrame;
}

/** SubContent — a submenu's Content, at the end side of its SubTrigger. */
@Directive({
    selector: "[fuiContextMenuSubContent]",
    providers: [
        {
            provide: MenuContentPart,
            useExisting: forwardRef(() => ContextMenuSubContent),
        },
    ],
})
export class ContextMenuSubContent extends MenuSubContentPart {
    protected override readonly defaults: MenuPlacement = {
        align: "start",
        alignOffset: 4,
        side: "inline-end",
        sideOffset: 0,
    };
    override readonly marks = { "data-slot": "context-menu-sub-content" };
    protected readonly frame = ContextMenuFrame;
}

/** Sub — a submenu's root, unstyled: it only groups its SubTrigger and SubContent. */
@Directive({
    selector: "[fuiContextMenuSub]",
    hostDirectives: [
        {
            directive: ContextMenuSubmenuRoot,
            inputs: MENU_INPUTS.submenuRoot,
            outputs: MENU_INPUTS.rootOutputs,
        },
    ],
})
export class ContextMenuSub {}

@Directive({
    selector: "[fuiContextMenuItem]",
    hostDirectives: [
        { directive: ContextMenuItemPrimitive, inputs: MENU_INPUTS.item },
    ],
})
export class ContextMenuItem extends MenuItemPart {}

@Directive({
    selector: "[fuiContextMenuSelectableItem]",
    hostDirectives: [
        { directive: ContextMenuItemPrimitive, inputs: MENU_INPUTS.item },
    ],
})
export class ContextMenuSelectableItem extends MenuSelectableItemPart {}

@Directive({
    selector: "[fuiContextMenuLabel]",
    hostDirectives: [
        { directive: ContextMenuGroupLabel, inputs: MENU_INPUTS.groupLabel },
    ],
})
export class ContextMenuLabel extends MenuLabelPart {}

@Directive({
    selector: "[fuiContextMenuSeparator]",
    hostDirectives: [ContextMenuSeparatorPrimitive],
})
export class ContextMenuSeparator extends MenuSeparatorPart {}

@Directive({
    selector: "[fuiContextMenuGroup]",
    hostDirectives: [ContextMenuGroupPrimitive],
})
export class ContextMenuGroup extends MenuGroupPart {}

@Directive({ selector: "[fuiContextMenuShortcut]" })
export class ContextMenuShortcut extends MenuShortcutPart {}

@Component({
    selector: "[fuiContextMenuCheckboxItem]",
    imports: [ContextMenuCheckboxItemIndicator, LucideCheck],
    hostDirectives: [
        {
            directive: ContextMenuCheckboxItemPrimitive,
            inputs: MENU_INPUTS.checkboxItem,
            outputs: MENU_INPUTS.checkboxItemOutputs,
        },
    ],
    template: templates.checkboxItem,
})
export class ContextMenuCheckboxItem extends MenuCheckableItemPart {}

@Directive({
    selector: "[fuiContextMenuRadioGroup]",
    hostDirectives: [
        {
            directive: ContextMenuRadioGroupPrimitive,
            inputs: MENU_INPUTS.radioGroup,
            outputs: MENU_INPUTS.radioGroupOutputs,
        },
    ],
})
export class ContextMenuRadioGroup extends MenuRadioGroupPart {}

@Component({
    selector: "[fuiContextMenuRadioItem]",
    imports: [ContextMenuRadioItemIndicator, LucideCheck],
    hostDirectives: [
        {
            directive: ContextMenuRadioItemPrimitive,
            inputs: MENU_INPUTS.radioItem,
        },
    ],
    template: templates.radioItem,
})
export class ContextMenuRadioItem extends MenuCheckableItemPart {}

@Component({
    selector: "[fuiContextMenuSubTrigger]",
    imports: [LucideChevronRight],
    hostDirectives: [
        {
            directive: ContextMenuSubmenuTrigger,
            inputs: MENU_INPUTS.submenuTrigger,
        },
    ],
    template: templates.subTrigger,
})
export class ContextMenuSubTrigger extends MenuSubTriggerPart {}

/** Context Menu's directives and components, for a component's `imports`. */
export const CONTEXT_MENU = [
    ContextMenuRoot,
    ContextMenuTrigger,
    ContextMenuContent,
    ContextMenuSubContent,
    ContextMenuSub,
    ContextMenuItem,
    ContextMenuSelectableItem,
    ContextMenuLabel,
    ContextMenuSeparator,
    ContextMenuGroup,
    ContextMenuShortcut,
    ContextMenuCheckboxItem,
    ContextMenuRadioGroup,
    ContextMenuRadioItem,
    ContextMenuSubTrigger,
] as const;
