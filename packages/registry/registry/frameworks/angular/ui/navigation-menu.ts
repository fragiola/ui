import { NgTemplateOutlet } from "@angular/common";
import {
    booleanAttribute,
    Component,
    computed,
    Directive,
    Injector,
    inject,
    input,
} from "@angular/core";
import {
    NavigationMenuArrow as NavigationMenuArrowPrimitive,
    NavigationMenuBackdrop as NavigationMenuBackdropPrimitive,
    NavigationMenuContent as NavigationMenuContentPrimitive,
    NavigationMenuItem as NavigationMenuItemPrimitive,
    NavigationMenuLink as NavigationMenuLinkPrimitive,
    NavigationMenuList as NavigationMenuListPrimitive,
    NavigationMenuPopup as NavigationMenuPopupPrimitive,
    NavigationMenuPortal as NavigationMenuPortalPrimitive,
    NavigationMenuPositioner as NavigationMenuPositionerPrimitive,
    NavigationMenuRoot as NavigationMenuRootPrimitive,
    NavigationMenuTrigger as NavigationMenuTriggerPrimitive,
    NavigationMenuViewport as NavigationMenuViewportPrimitive,
} from "@fragiola/primitives-angular/navigation-menu";
import { LucideChevronDown } from "@lucide/angular";
import { LINK_TEXT } from "#/atoms/text";
import { foundation } from "#/families/foundation";
import { popup } from "#/families/popup";
import { POSITIONER_DEFAULTS, TemplatePart } from "#/lib/base";
import { cn } from "#/lib/cn";

// NavigationMenu — a strip of triggers where each opens a morphing popup
// whose viewport resizes between items, in Angular (React's:
// ui/navigation-menu.tsx, which says why there is no navigation family).
// The popup is `popup.content`; the viewport's size transition reads the
// primitive's `--popup-width` / `--popup-height`. Content layout (grids of
// links) is the consumer's.
//
//   <nav fuiNavigationMenuRoot>                          `[(value)]`: the open item's
//     <ul fuiNavigationMenuList>
//       <li fuiNavigationMenuItem>
//         <button fuiNavigationMenuTrigger>Product</button>     the chevron is its own
//         <ng-template fuiNavigationMenuContent>        created when its item opens, in the viewport
//           <a fuiNavigationMenuLink href="#">Analytics</a>
//         </ng-template>
//       </li>
//       <li fuiNavigationMenuItem><a fuiNavigationMenuLink href="#">Pricing</a></li>
//     </ul>
//     <ng-template fuiNavigationMenuPortal>               created while a Content is open
//       <div fuiNavigationMenuPositioner side="bottom" align="start">
//         <div fuiNavigationMenuPopup>
//           <div fuiNavigationMenuViewport></div>
//           <div fuiNavigationMenuArrow></div>
//         </div>
//       </div>
//     </ng-template>
//   </nav>
//
// A Link wears Text.Link's look (LINK_TEXT) on the consumer's anchor, a
// router link's too; with `closeOnClick` it closes the menu when pressed
// (Base UI's prop, which Fragiola Primitives' Link has not), through the
// Root's own `setValue`, controlled or not.

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** A part's own classes, merged with the consumer's `class`. */
@Directive({ host: { "[class]": "classes()" } })
abstract class NavigationMenuPart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected abstract readonly own: ClassValue;
    protected readonly classes = computed(() => cn(this.own, this.userClass()));
}

/** Root — the site's navigation (`<nav fuiNavigationMenuRoot>`), holding the open item's value. */
@Directive({
    selector: "[fuiNavigationMenuRoot]",
    hostDirectives: [
        {
            directive: NavigationMenuRootPrimitive,
            inputs: [
                "value",
                "defaultValue",
                "delay",
                "closeDelay",
                "orientation",
                "loopFocus",
            ],
            outputs: ["valueChange", "valueChangeDetails"],
        },
    ],
    host: { "data-slot": "navigation-menu" },
})
export class NavigationMenuRoot extends NavigationMenuPart {
    protected readonly own = "flex flex-col gap-2";
}

@Directive({
    selector: "[fuiNavigationMenuList]",
    hostDirectives: [NavigationMenuListPrimitive],
    host: { "data-slot": "navigation-menu-list" },
})
export class NavigationMenuList extends NavigationMenuPart {
    protected readonly own = "flex flex-row items-center gap-1";
}

@Directive({
    selector: "[fuiNavigationMenuItem]",
    hostDirectives: [
        { directive: NavigationMenuItemPrimitive, inputs: ["value"] },
    ],
    host: { "data-slot": "navigation-menu-item" },
})
export class NavigationMenuItem extends NavigationMenuPart {
    protected readonly own = "relative";
}

/**
 * Trigger — no typography of its own (the consumer's text is the label).
 * The open state is `data-popup-open:bg-palette-soft` (a role). The chevron
 * sits on the inline end and turns on open.
 */
@Component({
    selector: "[fuiNavigationMenuTrigger]",
    imports: [LucideChevronDown],
    hostDirectives: [
        { directive: NavigationMenuTriggerPrimitive, inputs: ["disabled"] },
    ],
    host: { "data-slot": "navigation-menu-trigger", "[class]": "classes()" },
    template: `<ng-content /><svg lucideChevronDown [class]="icon" data-slot="navigation-menu-icon"></svg>`,
})
export class NavigationMenuTrigger {
    protected readonly icon =
        "size-icon text-palette-accent/85 transition-transform duration-200 in-data-popup-open:rotate-180";
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn(
            "relative cursor-pointer inline-flex items-center gap-2 whitespace-nowrap rounded-control px-3 py-1.5 text-sm font-medium text-palette-accent/85 select-none",
            foundation.hover(),
            foundation.focus(),
            "data-popup-open:bg-palette-soft data-popup-open:text-palette-contrast",
            this.userClass(),
        ),
    );
}

/**
 * The injector at the Content's rendered element, under Fragiola
 * Primitives' Content: the Content's children are created with it, so
 * what the primitive provides there (a nested Root reads it) reaches them.
 */
@Directive({ selector: "[fuiNavigationMenuContentScope]", exportAs: "scope" })
class NavigationMenuContentScope {
    readonly injector = inject(Injector);
}

/** The rendered Content around a Content's template. */
@Component({
    selector: "fui-navigation-menu-content-frame",
    imports: [
        NavigationMenuContentPrimitive,
        NavigationMenuContentScope,
        NgTemplateOutlet,
    ],
    host: { class: "contents" },
    template: `<div *navigationMenuContent fuiNavigationMenuContentScope #scope="scope" data-slot="navigation-menu-content" [class]="content.classes()"><ng-container [ngTemplateOutlet]="content.template" [ngTemplateOutletInjector]="scope.injector" /></div>`,
})
class NavigationMenuContentFrame {
    protected readonly content = inject(NavigationMenuContent);
}

/**
 * Content — an item's panel, on the consumer's `<ng-template>`: Fragiola
 * Primitives renders it into the Viewport while its item is open. Switching
 * items hides the outgoing content at once (it stays mounted over the
 * incoming one until its exit ends); only the incoming one transitions in,
 * from the side of the trigger that activated it. Closing the menu fades it
 * with the popup. `activation-direction` is physical in the primitive, so
 * the translate is too.
 */
@Directive({ selector: "[fuiNavigationMenuContent]" })
export class NavigationMenuContent extends TemplatePart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    readonly classes = computed(() =>
        cn(
            "flex flex-col gap-2 p-2 outline-none",
            "transition-[opacity,translate] duration-200 ease-out motion-reduce:transition-none",
            "data-starting-style:opacity-0 data-ending-style:opacity-0",
            "data-starting-style:data-[activation-direction=left]:-translate-x-8",
            "data-starting-style:data-[activation-direction=right]:translate-x-8",
            "data-ending-style:not-data-[activation-direction=none]:data-activation-direction:hidden",
            this.userClass(),
        ),
    );
    protected readonly frame = NavigationMenuContentFrame;
}

/**
 * Link — Text.Link's look on the consumer's anchor (a router link's too).
 * The active state is a role (`data-active:text-palette-contrast`). With
 * `closeOnClick` it closes the menu when pressed, after the consumer's own
 * `(click)` (unless that prevented the default).
 */
@Directive({
    selector: "[fuiNavigationMenuLink]",
    hostDirectives: [
        { directive: NavigationMenuLinkPrimitive, inputs: ["active"] },
    ],
    host: {
        "data-slot": "navigation-menu-link",
        "(click)": "press($event)",
    },
})
export class NavigationMenuLink extends NavigationMenuPart {
    /** Close the menu when the link is pressed (Base UI's prop). */
    readonly closeOnClick = input(false, { transform: booleanAttribute });
    readonly #root = inject(NavigationMenuRootPrimitive, { optional: true });
    protected readonly own = cn(
        LINK_TEXT,
        "text-palette-accent/85 data-active:text-palette-contrast",
    );

    protected press(event: MouseEvent): void {
        if (!this.closeOnClick()) return;
        // after every listener on the anchor, the consumer's included
        queueMicrotask(() => {
            if (!event.defaultPrevented)
                this.#root?.setValue(null, "item-press", event);
        });
    }
}

/** The portal and its wrapper around a Portal's template. */
@Component({
    selector: "fui-navigation-menu-portal-frame",
    imports: [NavigationMenuPortalPrimitive, NgTemplateOutlet],
    host: { class: "contents" },
    template: `<ng-container *navigationMenuPortal="portal.options()"><div data-slot="navigation-menu-portal" [attr.class]="portal.classes()"><ng-container [ngTemplateOutlet]="portal.template" /></div></ng-container>`,
})
class NavigationMenuPortalFrame {
    protected readonly portal = inject(NavigationMenuPortal);
}

/**
 * Portal — moves the Backdrop and the Positioner to the end of `body` (or
 * `container`) while a Content is open. Fragiola Primitives' Portal renders
 * no element of its own (Base UI's is a div): the div here carries the
 * portal's slot and the consumer's `class`, so everything keyed on
 * `navigation-menu-portal` finds it on every base.
 */
@Directive({ selector: "[fuiNavigationMenuPortal]" })
export class NavigationMenuPortal extends TemplatePart {
    readonly container = input<Element | null | undefined>(undefined);
    readonly userClass = input<ClassValue>("", { alias: "class" });
    readonly classes = computed(() => cn(this.userClass()) || null);
    readonly options = computed(() => ({
        container: this.container() ?? undefined,
    }));
    protected readonly frame = NavigationMenuPortalFrame;
}

/**
 * Positioner — places the popup by the open item's trigger. Base UI's
 * collision padding (POSITIONER_DEFAULTS) unless `collisionPadding` says
 * otherwise: a directive cannot give a host directive's input a default,
 * so this one extends Fragiola Primitives' Positioner.
 */
@Directive({
    selector: "[fuiNavigationMenuPositioner]",
    host: {
        "data-slot": "navigation-menu-positioner",
        "[class]": "classes()",
    },
})
export class NavigationMenuPositioner extends NavigationMenuPositionerPrimitive {
    override readonly collisionPadding = input<number | undefined>(
        POSITIONER_DEFAULTS.collisionPadding,
    );
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn("z-50 outline-none", this.userClass()),
    );
}

/** Popup — `popup.content`, the same floating box as dropdown-menu and popover. */
@Directive({
    selector: "[fuiNavigationMenuPopup]",
    hostDirectives: [NavigationMenuPopupPrimitive],
    host: { "data-slot": "navigation-menu-popup" },
})
export class NavigationMenuPopup extends NavigationMenuPart {
    protected readonly own = cn(popup.content(), "overflow-hidden");
}

/**
 * Viewport — where the open Content renders; it morphs between items of
 * different sizes through the popup's `--popup-width` / `--popup-height`.
 */
@Directive({
    selector: "[fuiNavigationMenuViewport]",
    hostDirectives: [NavigationMenuViewportPrimitive],
    host: { "data-slot": "navigation-menu-viewport" },
})
export class NavigationMenuViewport extends NavigationMenuPart {
    protected readonly own =
        "flex w-full origin-(--transform-origin) transition-[width,height] duration-200";
}

@Directive({
    selector: "[fuiNavigationMenuArrow]",
    hostDirectives: [NavigationMenuArrowPrimitive],
    host: { "data-slot": "navigation-menu-arrow" },
})
export class NavigationMenuArrow extends NavigationMenuPart {
    protected readonly own = cn(
        "z-50 size-2 rotate-45 border border-palette-line bg-palette-base",
        "data-[side=bottom]:top-0 data-[side=bottom]:-translate-y-1/2",
        "data-[side=top]:bottom-0 data-[side=top]:translate-y-1/2",
        "data-[side=left]:right-0 data-[side=left]:translate-x-1/2",
        "data-[side=right]:left-0 data-[side=right]:-translate-x-1/2",
    );
}

@Directive({
    selector: "[fuiNavigationMenuBackdrop]",
    hostDirectives: [NavigationMenuBackdropPrimitive],
    host: { "data-slot": "navigation-menu-backdrop" },
})
export class NavigationMenuBackdrop extends NavigationMenuPart {
    protected readonly own = cn(
        "fixed inset-0 z-40 bg-scrim",
        "data-open:animate-in data-open:fade-in-0",
        "data-closed:animate-out data-closed:fade-out-0 data-closed:fill-mode-forwards duration-150",
    );
}

/** NavigationMenu's directives and components, for a component's `imports`. */
export const NAVIGATION_MENU = [
    NavigationMenuRoot,
    NavigationMenuList,
    NavigationMenuItem,
    NavigationMenuTrigger,
    NavigationMenuContent,
    NavigationMenuLink,
    NavigationMenuPortal,
    NavigationMenuPositioner,
    NavigationMenuPopup,
    NavigationMenuViewport,
    NavigationMenuArrow,
    NavigationMenuBackdrop,
] as const;
