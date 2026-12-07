import { NgTemplateOutlet } from "@angular/common";
import {
    afterNextRender,
    booleanAttribute,
    Component,
    computed,
    DestroyRef,
    Directive,
    ElementRef,
    Injector,
    inject,
    input,
    type OnInit,
    output,
    signal,
    ViewContainerRef,
} from "@angular/core";
import { Button } from "@fragiola/primitives-angular/button";
import {
    TooltipProvider as TooltipProviderPrimitive,
    TooltipRoot as TooltipRootPrimitive,
    TooltipTrigger as TooltipTriggerPrimitive,
} from "@fragiola/primitives-angular/tooltip";
import { LucidePanelLeft } from "@lucide/angular";
import { tv } from "tailwind-variants";
import { badge } from "#/atoms/badge";
import { clickable } from "#/atoms/clickable";
import { foundation } from "#/families/foundation";
import { menu } from "#/families/menu";
import { injectDirection } from "#/lib/base";
import { cn } from "#/lib/cn";
import { DRAWER } from "#/ui/drawer";
import { FieldBody, FieldRow } from "#/ui/field";
import { Separator } from "#/ui/separator";
import { Skeleton } from "#/ui/skeleton";
import { TooltipContent } from "#/ui/tooltip";

// Sidebar — the app shell's navigation column, in Angular (React's:
// ui/sidebar.tsx, which says why it is a recombination of existing parts,
// why icon mode needs no !important, why the palette is `raised`, why the
// layout is relative to the Provider and not to the viewport, why there is
// no persistence and why `side` is logical). Every part points at a piece
// the library already has: menu.navItem / navSubItem, menu.label,
// Clickable.Button, Badge, Skeleton, Separator, a Field row, the Drawer on
// mobile and the Tooltip in icon mode. What is left here is structure.
//
// Each part is a directive (or, when it renders markup of its own, a
// component) on the consumer's element, which is React's `render`: a
// MenuButton is `<a fuiSidebarMenuButton href="#">`, or the trigger of a
// menu (`<button fuiDropdownMenuTrigger fuiSidebarMenuButton size="lg">`).
// `tooltip="Home"` on a MenuButton makes it a Tooltip's trigger, shown
// beside the icon while an icon-mode sidebar is collapsed. Sidebar.Input is
// the field row around the consumer's own input
// (`<div fuiSidebarInput><input fuiInput placeholder="Search"></div>`).
// React's useSidebar is injectSidebar().
//
//   <div fuiSidebarProvider>                     the wrapper, a size container
//     <div fuiSidebarRoot collapsible="icon">    the column (a Drawer when narrow)
//       <div fuiSidebarHeader>…</div>
//       <div fuiSidebarContent>
//         <div fuiSidebarGroup>
//           <div fuiSidebarGroupLabel>Platform</div>
//           <div fuiSidebarGroupContent>
//             <ul fuiSidebarMenu>
//               <li fuiSidebarMenuItem>
//                 <a fuiSidebarMenuButton href="#home" tooltip="Home" [isActive]="true">…</a>
//               </li>
//             </ul>
//           </div>
//         </div>
//       </div>
//       <button fuiSidebarRail></button>
//     </div>
//     <main fuiSidebarInset>
//       <button fuiSidebarTrigger></button>
//     </main>
//   </div>

const SIDEBAR_WIDTH = "16rem";
const SIDEBAR_KEYBOARD_SHORTCUT = "b";
// Below this wrapper width the sidebar is a Drawer. Must equal Tailwind's
// `--container-2xl`, the `@2xl/sidebar:` used in the classes below.
const SIDEBAR_MOBILE_THRESHOLD_REM = 42;

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

type Side = "start" | "end";
type Variant = "sidebar" | "floating" | "inset";
type Collapsible = "offcanvas" | "icon" | "none";
type ButtonVariant = "solid" | "ghost" | "outline" | "icon";
type ButtonSize = "xs" | "sm" | "md";

/** The sidebar's state and actions, inside a Sidebar.Provider (React's useSidebar). */
export type SidebarContext = {
    state: () => "expanded" | "collapsed";
    open: () => boolean;
    setOpen: (open: boolean) => void;
    openMobile: () => boolean;
    setOpenMobile: (open: boolean) => void;
    isMobile: () => boolean;
    toggleSidebar: () => void;
};

/** A styled part: the consumer's `class` merged with the part's own. */
@Directive({ host: { "[class]": "classes()" } })
abstract class SidebarStyledPart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected abstract readonly own: ClassValue;
    protected readonly classes = computed(() => cn(this.own, this.userClass()));
}

// ─── Provider ───────────────────────────────────────────────────────────────
// The state (`[(open)]`, or `defaultOpen` uncontrolled), the keyboard
// shortcut and the wrapper: the size container the whole layout reads. The
// wrapper declares `palette-raised` and paints nothing, except in the
// `inset` variant, where it is the raised floor the Inset card sits on. The
// tooltips' Provider is composed on it (it renders no element).

@Directive({
    selector: "[fuiSidebarProvider]",
    hostDirectives: [TooltipProviderPrimitive],
    host: {
        "data-slot": "sidebar-wrapper",
        "[style.--sidebar-width]": "width",
        "[class]": "classes()",
        "(window:keydown)": "onKeyDown($event)",
    },
})
export class SidebarProvider {
    readonly defaultOpen = input(true, { transform: booleanAttribute });
    /** Controlled when set; `(openChange)` reports every change either way. */
    readonly open = input<boolean | undefined>(undefined);
    readonly openChange = output<boolean>();
    readonly userClass = input<ClassValue>("", { alias: "class" });

    protected readonly width = SIDEBAR_WIDTH;
    protected readonly classes = computed(() =>
        cn(
            "palette-raised group/sidebar-wrapper @container/sidebar flex min-h-svh w-full",
            "has-[[data-slot=sidebar][data-variant=inset]]:bg-palette-base",
            this.userClass(),
        ),
    );

    // Internal state, overridden by `open` when controlled. Uncontrolled
    // keeps its own state even when it reports changes (the cookie recipe).
    readonly #internal = signal<boolean | undefined>(undefined);
    readonly #open = computed(
        () => this.open() ?? this.#internal() ?? this.defaultOpen(),
    );
    readonly #openMobile = signal(false);
    readonly #isMobile = signal(false);

    readonly context: SidebarContext = {
        state: computed(() => (this.#open() ? "expanded" : "collapsed")),
        open: this.#open,
        setOpen: (open) => this.#setOpen(open),
        openMobile: this.#openMobile.asReadonly(),
        setOpenMobile: (open) => this.#openMobile.set(open),
        isMobile: this.#isMobile.asReadonly(),
        toggleSidebar: () => this.#toggle(),
    };

    constructor() {
        // Whether the wrapper is narrower than the mobile threshold. Measured
        // on the element, not the window: the wrapper is what the container
        // variant reads.
        const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
        let observer: ResizeObserver | undefined;
        afterNextRender(() => {
            observer = new ResizeObserver(([entry]) => {
                if (!entry) return;
                const rem = Number.parseFloat(
                    getComputedStyle(document.documentElement).fontSize,
                );
                this.#isMobile.set(
                    entry.contentRect.width <
                        SIDEBAR_MOBILE_THRESHOLD_REM * rem,
                );
            });
            observer.observe(host);
        });
        inject(DestroyRef).onDestroy(() => observer?.disconnect());
    }

    #setOpen(open: boolean): void {
        if (this.open() === undefined) this.#internal.set(open);
        this.openChange.emit(open);
    }

    #toggle(): void {
        if (this.#isMobile()) this.#openMobile.update((open) => !open);
        else this.#setOpen(!this.#open());
    }

    // Not while typing: in a field, Ctrl/⌘+B belongs to the field (bold in a
    // rich-text editor), and a handler that already took the key wins.
    protected onKeyDown(event: KeyboardEvent): void {
        const target = event.target as Element | null;
        if (
            event.defaultPrevented ||
            target?.closest?.(
                "input, textarea, select, [contenteditable]:not([contenteditable='false'])",
            )
        ) {
            return;
        }
        if (
            event.key === SIDEBAR_KEYBOARD_SHORTCUT &&
            (event.metaKey || event.ctrlKey)
        ) {
            event.preventDefault();
            this.#toggle();
        }
    }
}

/** The sidebar's state and actions, inside a Sidebar.Provider (in an injection context). */
export function injectSidebar(): SidebarContext {
    const provider = inject(SidebarProvider, { optional: true });
    if (!provider) {
        throw new Error(
            "injectSidebar must be used within a Sidebar.Provider.",
        );
    }
    return provider.context;
}

// ─── Root ───────────────────────────────────────────────────────────────────
// Three nested elements on desktop, each with one job (React's file details
// them): `sidebar` (the consumer's element) is the sticky flex item whose
// WIDTH collapses, `container` clips on the inline axis and holds the
// floating/inset gutter, `inner` is the painted panel, anchored to the far
// edge so it slides out. Narrower than the threshold it is a Drawer, on the
// physical edge the reading direction gives `side`; the consumer's element
// then takes no box (`contents`) and the Drawer's popup is the sidebar.

@Component({
    selector: "[fuiSidebarRoot]",
    imports: [DRAWER, NgTemplateOutlet],
    host: {
        "data-slot": "sidebar",
        "[attr.data-slot]": "mode() === 'mobile' ? null : 'sidebar'",
        "[attr.data-state]": "mode() === 'desktop' ? sidebar.state() : null",
        "[attr.data-collapsible]":
            "mode() === 'desktop' ? (sidebar.state() === 'collapsed' ? collapsible() : '') : null",
        "[attr.data-variant]": "mode() === 'mobile' ? null : variant()",
        "[attr.data-side]": "mode() === 'mobile' ? null : side()",
        "[class]": "classes()",
    },
    template: `
        <ng-template #children><ng-content /></ng-template>
        @switch (mode()) {
            @case ("mobile") {
                <ng-container
                    fuiDrawerRoot
                    [open]="sidebar.openMobile()"
                    (openChange)="sidebar.setOpenMobile($event)"
                    [swipeDirection]="edge()"
                >
                    <ng-template fuiDrawerPortal>
                        <div fuiDrawerBackdrop></div>
                        <div fuiDrawerViewport [side]="edge()">
                            <div fuiDrawerPopup [side]="edge()" [attr.data-slot]="'sidebar'" data-mobile="true" [class]="mobileClass()">
                                <div fuiDrawerContent [showClose]="false" [class]="mobileContentClass">
                                    <h2 fuiDrawerTitle [class]="srOnly">Sidebar</h2>
                                    <p fuiDrawerDescription [class]="srOnly">Displays the mobile sidebar.</p>
                                    <ng-container [ngTemplateOutlet]="children" />
                                </div>
                            </div>
                        </div>
                    </ng-template>
                </ng-container>
            }
            @case ("desktop") {
                <div data-slot="sidebar-container" [class]="containerClass()">
                    <div data-slot="sidebar-inner" [class]="innerClass()">
                        <ng-container [ngTemplateOutlet]="children" />
                    </div>
                </div>
            }
            @default {
                <ng-container [ngTemplateOutlet]="children" />
            }
        }
    `,
})
export class SidebarRoot {
    readonly side = input<Side>("start");
    readonly variant = input<Variant>("sidebar");
    readonly collapsible = input<Collapsible>("offcanvas");
    readonly userClass = input<ClassValue>("", { alias: "class" });

    protected readonly sidebar = injectSidebar();
    readonly #direction = injectDirection();

    protected readonly mode = computed(() =>
        this.collapsible() === "none"
            ? "none"
            : this.sidebar.isMobile()
              ? "mobile"
              : "desktop",
    );

    // The Drawer's side is physical; `start` is the left edge only in LTR.
    protected readonly edge = computed(() =>
        (this.side() === "start") === (this.#direction() === "ltr")
            ? "left"
            : "right",
    );

    protected readonly srOnly = "sr-only";
    protected readonly mobileContentClass = "h-full";

    // Only the palette crosses into the portalled popup. The rest of `class`
    // places the desktop column and would misplace the Drawer.
    protected readonly mobileClass = computed(() =>
        cn(
            "palette-raised w-72 text-palette-contrast",
            cn(this.userClass())
                .split(/\s+/)
                .filter((name) => name.startsWith("palette-")),
        ),
    );

    protected readonly classes = computed(() => {
        const mode = this.mode();
        if (mode === "mobile") return "contents";
        if (mode === "none") {
            return cn(
                "palette-raised flex h-full w-(--sidebar-width) flex-col bg-palette-base text-palette-contrast",
                this.userClass(),
            );
        }
        const variant = this.variant();
        return cn(
            "palette-raised group/sidebar text-palette-contrast",
            "hidden @2xl/sidebar:block",
            // z-10: sticky makes a stacking context, and the Inset after it
            // is positioned: without it the Inset paints over the part of
            // the Rail that straddles the edge.
            "sticky top-0 z-10 h-svh max-h-full shrink-0 self-start",
            "w-(--sidebar-width) transition-[width] duration-200 ease-linear motion-reduce:transition-none",
            "data-[collapsible=offcanvas]:w-0",
            // The icon rail is spacing units (3rem at the default density),
            // so it follows the density axis; `--sidebar-width-icon`
            // overrides it.
            "[--sidebar-rail:var(--sidebar-width-icon,calc(var(--spacing)*12))]",
            "data-[collapsible=icon]:w-[calc(var(--sidebar-rail)+2*var(--sidebar-gutter)+var(--sidebar-frame))]",
            variant === "sidebar" &&
                "[--sidebar-frame:1px] [--sidebar-gutter:0px]",
            variant === "floating" &&
                "[--sidebar-frame:2px] [--sidebar-gutter:calc(var(--spacing)*2)]",
            variant === "inset" &&
                "[--sidebar-frame:0px] [--sidebar-gutter:calc(var(--spacing)*2)]",
            this.userClass(),
        );
    });

    protected readonly containerClass = computed(() =>
        cn(
            "flex size-full overflow-x-clip p-(--sidebar-gutter)",
            // Off canvas is out of reach, not only out of sight, once the
            // slide has finished (visibility transitions discretely). Not
            // `inert`: the Rail renders in here and must stay clickable.
            "transition-[visibility] duration-200 motion-reduce:transition-none",
            "group-data-[collapsible=offcanvas]/sidebar:invisible",
            // The inner panel is anchored to the edge away from the side, so
            // it leaves by the side it lives on.
            this.side() === "start" ? "justify-end" : "justify-start",
        ),
    );

    protected readonly innerClass = computed(() => {
        const variant = this.variant();
        const side = this.side();
        return cn(
            "flex h-full w-full min-w-0 flex-col bg-palette-base",
            this.collapsible() === "offcanvas" &&
                "w-[calc(var(--sidebar-width)-2*var(--sidebar-gutter))] shrink-0",
            variant === "sidebar" && "border-palette-line",
            variant === "sidebar" && side === "start" && "border-e",
            variant === "sidebar" && side === "end" && "border-s",
            // The raised frame without its palette class: the Root declares
            // the palette, and a swap on it must reach this card.
            variant === "floating" && foundation.panel({ class: "shadow-sm" }),
        );
    });
}

// ─── Trigger ────────────────────────────────────────────────────────────────
// The icon button, not a new one: Clickable, icon fill, square form, the
// panel icon mirrored under RTL (or the element's own content).

/** A part with Clickable.Button's look, which `variant`, `size` and `shape` override. */
@Directive({ host: { "[class]": "classes()" } })
abstract class SidebarButtonPart {
    abstract readonly variant: () => ButtonVariant;
    abstract readonly size: () => ButtonSize;
    readonly shape = input<"auto" | "square">("square");
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected abstract readonly own: ClassValue;
    readonly #button = inject(Button);
    protected readonly classes = computed(() =>
        cn(
            clickable({
                variant: this.variant(),
                size: this.size(),
                shape: this.shape(),
                disabled: this.#button.disabled() || undefined,
            }),
            this.own,
            this.userClass(),
        ),
    );
}

const BUTTON_INPUTS = ["disabled", "focusableWhenDisabled", "type"];

@Component({
    selector: "[fuiSidebarTrigger]",
    imports: [LucidePanelLeft],
    hostDirectives: [{ directive: Button, inputs: BUTTON_INPUTS }],
    host: { "data-slot": "sidebar-trigger", "(click)": "toggle()" },
    template: `<ng-content><svg lucidePanelLeft [class]="mirror"></svg><span [class]="srOnly">Toggle Sidebar</span></ng-content>`,
})
export class SidebarTrigger extends SidebarButtonPart {
    readonly variant = input<ButtonVariant>("icon");
    readonly size = input<ButtonSize>("sm");
    protected readonly own = "";
    protected readonly mirror = "rtl:-scale-x-100";
    protected readonly srOnly = "sr-only";
    readonly #sidebar = injectSidebar();

    protected toggle(): void {
        this.#sidebar.toggleSidebar();
    }
}

// ─── Rail ───────────────────────────────────────────────────────────────────
// A 16px hit area straddling the sidebar's inner edge, with a hairline on
// hover, out of the tab order (the Trigger is the keyboard path). It exists
// only on the desktop column (the one Root with `data-state`).

@Directive({
    selector: "[fuiSidebarRail]",
    host: {
        type: "button",
        "data-slot": "sidebar-rail",
        "aria-label": "Toggle Sidebar",
        tabindex: "-1",
        title: "Toggle Sidebar",
        "(click)": "toggle()",
    },
})
export class SidebarRail extends SidebarStyledPart {
    protected readonly own = cn(
        "visible absolute inset-y-0 z-20 hidden w-4 cursor-ew-resize outline-none",
        "group-data-[state]/sidebar:block",
        "after:absolute after:inset-y-0 after:inset-x-[calc(50%-1px)] after:transition-colors after:duration-150 hover:after:bg-palette-line",
        "group-data-[side=start]/sidebar:-end-2 group-data-[side=end]/sidebar:-start-2",
        "group-data-[collapsible=offcanvas]/sidebar:group-data-[side=start]/sidebar:-end-4",
        "group-data-[collapsible=offcanvas]/sidebar:group-data-[side=end]/sidebar:-start-4",
    );
    readonly #sidebar = injectSidebar();

    protected toggle(): void {
        this.#sidebar.toggleSidebar();
    }
}

// ─── Inset ──────────────────────────────────────────────────────────────────
// The page beside the sidebar: `palette-surface`, and in the `inset` variant
// the card on the raised floor the wrapper paints. It reads the Root
// through the wrapper (`group-has-[…]/sidebar-wrapper`).

@Directive({
    selector: "[fuiSidebarInset]",
    host: { "data-slot": "sidebar-inset" },
})
export class SidebarInset extends SidebarStyledPart {
    protected readonly own = cn(
        "palette-surface relative flex w-full min-w-0 flex-1 flex-col bg-palette-base",
        "@2xl/sidebar:group-has-[[data-slot=sidebar][data-variant=inset]]/sidebar-wrapper:m-2",
        "@2xl/sidebar:group-has-[[data-slot=sidebar][data-variant=inset]]/sidebar-wrapper:rounded-lg",
        "@2xl/sidebar:group-has-[[data-slot=sidebar][data-variant=inset]]/sidebar-wrapper:border",
        "@2xl/sidebar:group-has-[[data-slot=sidebar][data-variant=inset]]/sidebar-wrapper:border-palette-line",
        "@2xl/sidebar:group-has-[[data-slot=sidebar][data-variant=inset]]/sidebar-wrapper:shadow-sm",
        "@2xl/sidebar:group-has-[[data-slot=sidebar][data-variant=inset][data-side=start][data-state=expanded]]/sidebar-wrapper:ms-0",
        "@2xl/sidebar:group-has-[[data-slot=sidebar][data-variant=inset][data-side=end][data-state=expanded]]/sidebar-wrapper:me-0",
    );
}

// ─── Header, Footer, Content ────────────────────────────────────────────────

@Directive({
    selector: "[fuiSidebarHeader]",
    host: { "data-slot": "sidebar-header" },
})
export class SidebarHeader extends SidebarStyledPart {
    protected readonly own = "flex flex-col gap-2 p-2";
}

@Directive({
    selector: "[fuiSidebarFooter]",
    host: { "data-slot": "sidebar-footer" },
})
export class SidebarFooter extends SidebarStyledPart {
    protected readonly own = "flex flex-col gap-2 p-2";
}

/** Content — the part that scrolls; in icon mode it clips. */
@Directive({
    selector: "[fuiSidebarContent]",
    host: { "data-slot": "sidebar-content" },
})
export class SidebarContent extends SidebarStyledPart {
    protected readonly own = cn(
        "flex min-h-0 flex-1 flex-col gap-2 overflow-auto",
        "group-data-[collapsible=icon]/sidebar:overflow-hidden",
    );
}

// ─── Separator ──────────────────────────────────────────────────────────────
// The Separator, inset to the groups' padding by a wrapper's padding (the
// consumer's element), not a margin: a horizontal Separator is `w-full`.

@Component({
    selector: "[fuiSidebarSeparator]",
    imports: [Separator],
    host: { "data-slot": "sidebar-separator", class: "px-2" },
    template: `<div fuiSeparator [orientation]="orientation()" [decorative]="decorative()" [class]="userClass()"></div>`,
})
export class SidebarSeparator {
    readonly orientation = input<"horizontal" | "vertical">("horizontal");
    readonly decorative = input(false, { transform: booleanAttribute });
    readonly userClass = input<ClassValue>("", { alias: "class" });
}

// ─── Input ──────────────────────────────────────────────────────────────────
// A field, not a restyled input: the consumer's element is the Field row
// (the box, rule 3), which takes its `class`; the consumer's own input goes
// inside, in the row's body. It keeps the field's own height, and steps
// aside in icon mode like the labels.

@Component({
    selector: "[fuiSidebarInput]",
    imports: [FieldBody],
    hostDirectives: [FieldRow],
    host: {
        "data-slot": "sidebar-input",
        class: "group-data-[collapsible=icon]/sidebar:hidden",
    },
    template: `<div fuiFieldBody><ng-content /></div>`,
})
export class SidebarInput {}

// ─── Group ──────────────────────────────────────────────────────────────────

@Directive({
    selector: "[fuiSidebarGroup]",
    host: { "data-slot": "sidebar-group" },
})
export class SidebarGroup extends SidebarStyledPart {
    protected readonly own = "relative flex w-full min-w-0 flex-col p-2";
}

/**
 * GroupLabel — the menu family's label, on any element (a collapsible
 * group makes it the trigger). In icon mode it folds up and fades. Its
 * data-slot is its state's, as React's useRender writes it: a part it is
 * composed with (a trigger) keeps its own.
 */
@Directive({
    selector: "[fuiSidebarGroupLabel]",
    host: { "[attr.data-slot]": "slot" },
})
export class SidebarGroupLabel extends SidebarStyledPart {
    protected readonly own = cn(
        menu.label(),
        foundation.focusInset(),
        "flex h-8 shrink-0 items-center gap-2 rounded-md",
        "[&>svg]:size-icon [&>svg]:shrink-0",
        "transition-[margin,opacity] duration-200 ease-linear motion-reduce:transition-none",
        "group-data-[collapsible=icon]/sidebar:-mt-8 group-data-[collapsible=icon]/sidebar:opacity-0",
    );
    protected readonly slot = stateSlot("sidebar-group-label");
}

/**
 * GroupAction — Clickable's icon button at a 20px measure; its hit area
 * grows past its box where there is no pointer precision (outside the
 * desktop container). A part it is composed with keeps its data-slot.
 */
@Directive({
    selector: "[fuiSidebarGroupAction]",
    hostDirectives: [{ directive: Button, inputs: BUTTON_INPUTS }],
    host: { "[attr.data-slot]": "slot" },
})
export class SidebarGroupAction extends SidebarButtonPart {
    protected readonly marks = { "data-slot": "sidebar-group-action" } as const;
    protected readonly slot = stateSlot(this.marks["data-slot"]);
    readonly variant = input<ButtonVariant>("icon");
    readonly size = input<ButtonSize>("xs");
    protected readonly own = cn(
        "absolute end-3 top-3.5 size-5",
        "after:absolute after:-inset-2 @2xl/sidebar:after:hidden",
        "group-data-[collapsible=icon]/sidebar:hidden",
    );
}

@Directive({
    selector: "[fuiSidebarGroupContent]",
    host: { "data-slot": "sidebar-group-content" },
})
export class SidebarGroupContent extends SidebarStyledPart {
    protected readonly own = "w-full text-sm";
}

// ─── Menu ───────────────────────────────────────────────────────────────────

@Directive({
    selector: "[fuiSidebarMenu]",
    host: { "data-slot": "sidebar-menu" },
})
export class SidebarMenu extends SidebarStyledPart {
    protected readonly own = "flex w-full min-w-0 flex-col gap-1";
}

@Directive({
    selector: "[fuiSidebarMenuItem]",
    host: { "data-slot": "sidebar-menu-item" },
})
export class SidebarMenuItem extends SidebarStyledPart {
    protected readonly own = "group/menu-item relative";
}

/**
 * The `data-slot` a part's state gives (React's useRender writes it before
 * the consumer's props): a data-slot already on the element, a part it is
 * composed with (a menu's trigger), wins.
 */
function stateSlot(slot: string): string {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    return host.getAttribute("data-slot") ?? slot;
}

// MenuButton — `menu.navItem` plus two component axes (as Clickable's are),
// not family variants: `size` is measure, `variant` fill strategy. It makes
// room at its end when its item holds an action or a badge, and squares
// itself in icon mode.
const menuButton = tv({
    extend: menu.navItem,
    base: `
        peer/menu-button
        group-has-[[data-slot=sidebar-menu-action]]/menu-item:pe-8
        group-has-[[data-slot=sidebar-menu-badge]]/menu-item:pe-8
        group-data-[collapsible=icon]/sidebar:size-8
        group-data-[collapsible=icon]/sidebar:px-2
    `,
    variants: {
        variant: {
            ghost: "",
            outline: "border border-palette-line",
        },
        size: {
            sm: "h-7 text-xs",
            md: "",
            lg: "h-12 group-data-[collapsible=icon]/sidebar:px-0",
        },
    },
    defaultVariants: { variant: "ghost", size: "md" },
});

/** The label a MenuButton's tooltip shows beside the icon. */
@Component({
    selector: "fui-sidebar-menu-button-tooltip",
    imports: [TooltipContent],
    host: { class: "contents" },
    template: `<ng-template fuiTooltipContent side="inline-end" align="center">{{ button.tooltip() }}</ng-template>`,
})
class SidebarMenuButtonTooltip {
    protected readonly button = inject(SidebarMenuButton);
}

/**
 * MenuButton — a navigation item: `isActive` marks the current page
 * (`data-active`, lit and weighted). It is a Tooltip's trigger: with
 * `tooltip`, its label shows beside the icon while an icon-mode sidebar is
 * collapsed on desktop (any other opening is cancelled, as React's Root is
 * disabled then), rendered after the element.
 */
@Directive({
    selector: "[fuiSidebarMenuButton]",
    hostDirectives: [TooltipRootPrimitive, TooltipTriggerPrimitive],
    host: {
        "[attr.data-slot]": "slot",
        "[attr.data-size]": "size()",
        "[attr.data-active]": "isActive() ? '' : null",
    },
})
export class SidebarMenuButton extends SidebarStyledPart implements OnInit {
    readonly isActive = input(false, { transform: booleanAttribute });
    readonly variant = input<"ghost" | "outline" | undefined>(undefined);
    readonly size = input<"sm" | "md" | "lg">("md");
    /** Shown beside the icon while the sidebar is collapsed to icons. */
    readonly tooltip = input<string | undefined>(undefined);
    protected readonly slot = stateSlot("sidebar-menu-button");
    protected get own(): ClassValue {
        return menuButton({ variant: this.variant(), size: this.size() });
    }

    readonly #sidebar = injectSidebar();
    readonly #root = inject(SidebarRoot, { optional: true });
    readonly #container = inject(ViewContainerRef);
    readonly #injector = inject(Injector);

    constructor() {
        super();
        inject(TooltipRootPrimitive).openChangeDetails.subscribe(
            ({ open, details }) => {
                const shown =
                    !!this.tooltip() &&
                    this.#root?.collapsible() === "icon" &&
                    this.#sidebar.state() === "collapsed" &&
                    !this.#sidebar.isMobile();
                if (open && !shown) details.cancel();
            },
        );
    }

    ngOnInit(): void {
        if (!this.tooltip()) return;
        this.#container.createComponent(SidebarMenuButtonTooltip, {
            injector: this.#injector,
        });
    }
}

// The end-side slot of a menu item — an action or a badge — sits at a fixed
// offset from the item's top, per button size, not centred: an item that
// holds an open sub-menu is taller than its button.
const endSlot = `
    absolute end-1 top-1.5
    peer-data-[size=sm]/menu-button:top-1
    peer-data-[size=lg]/menu-button:top-3.5
    group-data-[collapsible=icon]/sidebar:hidden
`;

/**
 * MenuAction — an item's end action; `showOnHover` hides it until the item
 * is hovered or focused, on desktop. A part it is composed with (a menu's
 * trigger) keeps its data-slot, as React's props spread does.
 */
@Directive({
    selector: "[fuiSidebarMenuAction]",
    hostDirectives: [{ directive: Button, inputs: BUTTON_INPUTS }],
    host: { "[attr.data-slot]": "slot" },
})
export class SidebarMenuAction extends SidebarButtonPart {
    protected readonly marks = { "data-slot": "sidebar-menu-action" } as const;
    protected readonly slot = stateSlot(this.marks["data-slot"]);
    readonly variant = input<ButtonVariant>("icon");
    readonly size = input<ButtonSize>("xs");
    readonly showOnHover = input(false, { transform: booleanAttribute });
    protected get own(): ClassValue {
        return cn(
            endSlot,
            "size-5 peer-hover/menu-button:text-palette-contrast",
            "after:absolute after:-inset-2 @2xl/sidebar:after:hidden",
            this.showOnHover() &&
                "@2xl/sidebar:opacity-0 group-focus-within/menu-item:opacity-100 group-hover/menu-item:opacity-100 aria-expanded:opacity-100 data-popup-open:opacity-100",
        );
    }
}

/** MenuBadge — Badge, as it is: a counter is a badge. */
@Directive({
    selector: "[fuiSidebarMenuBadge]",
    host: { "data-slot": "sidebar-menu-badge" },
})
export class SidebarMenuBadge extends SidebarStyledPart {
    readonly variant = input<"soft" | "solid" | "outline">();
    protected get own(): ClassValue {
        return cn(
            badge({ variant: this.variant() }),
            endSlot,
            "pointer-events-none tabular-nums select-none",
        );
    }
}

// Skeleton rows. The text width varies between 50% and 90% so a loading
// list does not read as a grid, derived from an id (not Math.random) so a
// server render and the browser agree on it.
let skeletons = 0;

/** A width between 50% and 90%, from a string hash of the row's id, so neighbouring ids land far apart. */
function skeletonWidth(id: number): string {
    const seed = [...String(id)].reduce(
        (hash, char) => (hash * 31 + char.charCodeAt(0)) % 9973,
        7,
    );
    return String(50 + (seed % 41)).concat("%");
}

@Component({
    selector: "[fuiSidebarMenuSkeleton]",
    imports: [Skeleton],
    host: { "data-slot": "sidebar-menu-skeleton" },
    template: `@if (showIcon()) {<div fuiSkeleton [class]="icon"></div>}<div fuiSkeleton [class]="text" [style.--skeleton-width]="width"></div>`,
})
export class SidebarMenuSkeleton extends SidebarStyledPart {
    readonly showIcon = input(false, { transform: booleanAttribute });
    protected readonly own = "flex h-8 items-center gap-2 rounded-md px-2";
    protected readonly icon = "size-icon";
    protected readonly text = "h-4 max-w-(--skeleton-width) flex-1";
    protected readonly width = skeletonWidth(++skeletons);
}

// ─── Sub-menu ───────────────────────────────────────────────────────────────
// One level down: a line on the inline-start side and the family's
// navSubItem. Hidden in icon mode: an icon rail has no depth.

@Directive({
    selector: "[fuiSidebarMenuSub]",
    host: { "data-slot": "sidebar-menu-sub" },
})
export class SidebarMenuSub extends SidebarStyledPart {
    protected readonly own = cn(
        "mx-3.5 flex min-w-0 flex-col gap-1 border-s border-palette-line px-2.5 py-0.5",
        "group-data-[collapsible=icon]/sidebar:hidden",
    );
}

@Directive({
    selector: "[fuiSidebarMenuSubItem]",
    host: { "data-slot": "sidebar-menu-sub-item" },
})
export class SidebarMenuSubItem extends SidebarStyledPart {
    protected readonly own = "group/menu-sub-item relative";
}

const menuSubButton = tv({
    extend: menu.navSubItem,
    base: "min-w-0",
    variants: {
        size: { sm: "text-xs", md: "" },
    },
    defaultVariants: { size: "md" },
});

/** MenuSubButton — an item one level down (an `<a>`, or any element). */
@Directive({
    selector: "[fuiSidebarMenuSubButton]",
    host: {
        "[attr.data-slot]": "slot",
        "[attr.data-size]": "size()",
        "[attr.data-active]": "isActive() ? '' : null",
    },
})
export class SidebarMenuSubButton extends SidebarStyledPart {
    readonly isActive = input(false, { transform: booleanAttribute });
    readonly size = input<"sm" | "md">("md");
    protected readonly slot = stateSlot("sidebar-menu-sub-button");
    protected get own(): ClassValue {
        return menuSubButton({ size: this.size() });
    }
}

/** Sidebar's directives and components, for a component's `imports`. */
export const SIDEBAR = [
    SidebarProvider,
    SidebarRoot,
    SidebarTrigger,
    SidebarRail,
    SidebarInset,
    SidebarHeader,
    SidebarFooter,
    SidebarContent,
    SidebarSeparator,
    SidebarInput,
    SidebarGroup,
    SidebarGroupLabel,
    SidebarGroupAction,
    SidebarGroupContent,
    SidebarMenu,
    SidebarMenuItem,
    SidebarMenuButton,
    SidebarMenuAction,
    SidebarMenuBadge,
    SidebarMenuSkeleton,
    SidebarMenuSub,
    SidebarMenuSubItem,
    SidebarMenuSubButton,
] as const;
