import { NgTemplateOutlet } from "@angular/common";
import {
    booleanAttribute,
    Component,
    computed,
    Directive,
    forwardRef,
    inject,
    input,
} from "@angular/core";
import { Button } from "@fragiola/primitives-angular/button";
import {
    DrawerBackdrop as DrawerBackdropPrimitive,
    DrawerClose as DrawerClosePrimitive,
    DrawerContent as DrawerContentPrimitive,
    DrawerDescription as DrawerDescriptionPrimitive,
    DrawerPopup as DrawerPopupPrimitive,
    DrawerPortal as DrawerPortalPrimitive,
    DrawerRoot as DrawerRootPrimitive,
    DrawerTitle as DrawerTitlePrimitive,
    DrawerTrigger as DrawerTriggerPrimitive,
    DrawerViewport as DrawerViewportPrimitive,
} from "@fragiola/primitives-angular/drawer";
import { LucideX } from "@lucide/angular";
import { ClickableButton, clickable } from "#/atoms/clickable";
import { layer } from "#/families/layer";
import {
    type ClassValue,
    LayerPortalPart,
    layerTemplates,
} from "#/families/layer/parts";
import { cn } from "#/lib/cn";

// Drawer — an edge-anchored layer with real swipe and snap-point support, in
// Angular (React's: ui/drawer.tsx, which says why it is not a dialog nor a
// factory's item, how it anchors under RTL and why its radius is physical).
// It consumes the `layer` family directly (backdrop, panel, header, body,
// footer, title, description) over Fragiola Primitives' Drawer; its own
// parts are Viewport, Popup, Handle and Content. Portal is the layer
// family's portal part (a directive on the consumer's `<ng-template>`).
//
//   <ng-container fuiDrawerRoot swipeDirection="right">   renders no element
//     <button fuiDrawerTrigger fuiClickableButton variant="outline">Open</button>
//     <ng-template fuiDrawerPortal>                       created when it opens
//       <div fuiDrawerBackdrop></div>
//       <div fuiDrawerViewport side="right">
//         <div fuiDrawerPopup side="right">
//           <div fuiDrawerHandle></div>
//           <div fuiDrawerContent>                        the corner close button, then yours
//             <div fuiDrawerHeader>
//               <h2 fuiDrawerTitle>Notifications</h2>
//               <p fuiDrawerDescription>…</p>
//             </div>
//             <div fuiDrawerBody>…</div>
//             <div fuiDrawerFooter>
//               <button fuiDrawerClose variant="outline" size="md">Cancel</button>
//             </div>
//           </div>
//         </div>
//       </div>
//     </ng-template>
//   </ng-container>

type Side = "up" | "down" | "left" | "right";

/** Text.Heading's (h2) and Text.Paragraph's own classes (atoms/text): React renders Title and Description through them. */
const TEXT_HEADING_H2 = "font-semibold text-palette-contrast text-xl";
const TEXT_PARAGRAPH = "text-palette-contrast text-sm";

const templates = layerTemplates("drawer");

/** Root — holds the drawer's state (`[(open)]`, `swipeDirection`, `snapPoints`, `[(snapPoint)]`). It renders no element. */
@Directive({
    selector: "[fuiDrawerRoot]",
    hostDirectives: [
        {
            directive: DrawerRootPrimitive,
            inputs: [
                "open",
                "defaultOpen",
                "handle",
                "triggerId",
                "defaultTriggerId",
                "swipeDirection",
                "snapPoints",
                "snapPoint",
                "defaultSnapPoint",
            ],
            outputs: [
                "openChange",
                "openChangeDetails",
                "openChangeComplete",
                "snapPointChange",
                "snapPointChangeDetails",
            ],
        },
    ],
    host: { "data-slot": "drawer" },
})
export class DrawerRoot {}

/** Trigger — the consumer's button (`fuiClickableButton` beside it for the look). */
@Directive({
    selector: "[fuiDrawerTrigger]",
    hostDirectives: [
        {
            directive: DrawerTriggerPrimitive,
            inputs: ["disabled", "handle", "payload", "id"],
        },
    ],
    host: { "data-slot": "drawer-trigger" },
})
export class DrawerTrigger {}

/** The portal and its wrapper around a Portal's template. */
@Component({
    selector: "fui-drawer-portal-frame",
    imports: [DrawerPortalPrimitive, NgTemplateOutlet],
    host: { class: "contents" },
    template: templates.portal,
})
class DrawerPortalFrame {
    protected readonly portal = inject(LayerPortalPart);
}

/** Portal — renders the drawer in `document.body` (or `container`) while it is open. */
@Directive({
    selector: "[fuiDrawerPortal]",
    providers: [
        {
            provide: LayerPortalPart,
            useExisting: forwardRef(() => DrawerPortal),
        },
    ],
})
export class DrawerPortal extends LayerPortalPart {
    readonly marks = { "data-slot": "drawer-portal" };
    protected readonly frame = DrawerPortalFrame;
}

/** A styled part: the consumer's `class` merged with the part's own. */
@Directive({ host: { "[class]": "classes()" } })
abstract class DrawerStyledPart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected abstract readonly own: ClassValue;
    protected readonly classes = computed(() => cn(this.own, this.userClass()));
}

@Directive({
    selector: "[fuiDrawerBackdrop]",
    hostDirectives: [
        { directive: DrawerBackdropPrimitive, inputs: ["forceRender"] },
    ],
    host: { "data-slot": "drawer-backdrop" },
})
export class DrawerBackdrop extends DrawerStyledPart {
    protected readonly own = layer.backdrop();
}

/**
 * Viewport — the positioning container: the popup is anchored to an edge
 * through flex justify; the inline edges invert under RTL. It lets the
 * pointer through; the popup takes it.
 */
@Directive({
    selector: "[fuiDrawerViewport]",
    hostDirectives: [DrawerViewportPrimitive],
    host: {
        "data-slot": "drawer-viewport",
        "[attr.data-side]": "side()",
        "[class]": "classes()",
    },
})
export class DrawerViewport {
    readonly side = input<Side>("right");
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() => {
        const side = this.side();
        return cn(
            "fixed inset-0 z-50 flex pointer-events-none",
            side === "up" && "flex-col justify-start",
            side === "down" && "flex-col justify-end",
            side === "left" && "flex-row justify-start rtl:flex-row-reverse",
            side === "right" && "flex-row justify-end rtl:flex-row-reverse",
            this.userClass(),
        );
    });
}

/**
 * Popup — the surface: layer.panel, plus the size for the anchored edge,
 * the transform against the primitive's swipe-movement variables and the
 * slide on open and close (on `translate`, so it composes with the swipe
 * transform). The exit scales with the swipe's strength; the transition is
 * off while the finger is down. Radius is removed on the anchored edge only,
 * physical for left/right as the anchoring and the slide are.
 */
@Directive({
    selector: "[fuiDrawerPopup]",
    hostDirectives: [DrawerPopupPrimitive],
    host: {
        "data-slot": "drawer-popup",
        "[attr.data-side]": "side()",
        "[class]": "classes()",
    },
})
export class DrawerPopup {
    readonly side = input<Side>("right");
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() => {
        const side = this.side();
        return cn(
            layer.panel(),
            "pointer-events-auto outline-none",
            "ease-[cubic-bezier(0.32,0.72,0,1)] will-change-transform",
            "data-swiping:duration-0 data-swiping:select-none",
            "data-ending-style:duration-[calc(var(--drawer-swipe-strength,1)*300ms*var(--motion-scale,1))]",
            side === "right" &&
                "h-full w-80 rounded-r-none [transform:translateX(var(--drawer-swipe-movement-x))] data-starting-style:translate-x-full data-ending-style:translate-x-full",
            side === "left" &&
                "h-full w-80 rounded-l-none [transform:translateX(var(--drawer-swipe-movement-x))] data-starting-style:-translate-x-full data-ending-style:-translate-x-full",
            side === "up" &&
                "w-full max-h-[85vh] rounded-t-none [transform:translateY(var(--drawer-swipe-movement-y))] data-starting-style:-translate-y-full data-ending-style:-translate-y-full",
            side === "down" &&
                "w-full max-h-[85vh] rounded-b-none [transform:translateY(var(--drawer-swipe-movement-y))] data-starting-style:translate-y-full data-ending-style:translate-y-full",
            this.userClass(),
        );
    });
}

/** Handle — the swipe affordance: a small palette-line bar, drawer-specific. */
@Directive({
    selector: "[fuiDrawerHandle]",
    host: { "data-slot": "drawer-handle", "aria-hidden": "true" },
})
export class DrawerHandle extends DrawerStyledPart {
    protected readonly own =
        "mx-auto mt-3 mb-2 h-1.5 w-10 shrink-0 rounded-pill bg-palette-line";
}

/**
 * Content — the column inside the popup, with the corner close button
 * (Clickable.Button, icon, small) unless `[showClose]="false"`.
 */
@Component({
    selector: "[fuiDrawerContent]",
    imports: [DrawerClosePrimitive, ClickableButton, LucideX],
    hostDirectives: [DrawerContentPrimitive],
    host: { "data-slot": "drawer-content", "[class]": "classes()" },
    template: `@if (showClose()) {<button drawerClose fuiClickableButton variant="icon" shape="square" size="sm" aria-label="Close" [class]="closeClass"><svg lucideX></svg></button>}<ng-content />`,
})
export class DrawerContent {
    /** Whether to render the close affordance: a boolean that toggles a part, not a style variant. */
    readonly showClose = input(true, { transform: booleanAttribute });
    /** The corner close button's place (its surface is Clickable.Button's). */
    protected readonly closeClass = "absolute top-4 end-4";
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn("flex flex-col", this.userClass()),
    );
}

@Directive({
    selector: "[fuiDrawerHeader]",
    host: { "data-slot": "drawer-header" },
})
export class DrawerHeader extends DrawerStyledPart {
    protected readonly own = layer.header();
}

@Directive({
    selector: "[fuiDrawerBody]",
    host: { "data-slot": "drawer-body" },
})
export class DrawerBody extends DrawerStyledPart {
    protected readonly own = layer.body();
}

@Directive({
    selector: "[fuiDrawerFooter]",
    host: { "data-slot": "drawer-footer" },
})
export class DrawerFooter extends DrawerStyledPart {
    protected readonly own = layer.footer();
}

/** Title — Text.Heading's look (h2) under the family's. */
@Directive({
    selector: "[fuiDrawerTitle]",
    hostDirectives: [{ directive: DrawerTitlePrimitive, inputs: ["id"] }],
    host: { "data-slot": "drawer-title" },
})
export class DrawerTitle extends DrawerStyledPart {
    protected readonly own = cn(TEXT_HEADING_H2, layer.title());
}

/** Description — Text.Paragraph's look under the family's. */
@Directive({
    selector: "[fuiDrawerDescription]",
    hostDirectives: [{ directive: DrawerDescriptionPrimitive, inputs: ["id"] }],
    host: { "data-slot": "drawer-description" },
})
export class DrawerDescription extends DrawerStyledPart {
    protected readonly own = cn(TEXT_PARAGRAPH, layer.description());
}

/**
 * Close — closes the drawer: Clickable.Button's surface, ghost and small
 * unless `variant` and `size` say otherwise (React's `render` replaces the
 * whole button; here the button is the consumer's element, so its look is
 * the part's inputs).
 */
@Directive({
    selector: "[fuiDrawerClose]",
    hostDirectives: [
        DrawerClosePrimitive,
        {
            directive: Button,
            inputs: ["disabled", "focusableWhenDisabled", "type"],
        },
    ],
    host: { "data-slot": "drawer-close", "[class]": "classes()" },
})
export class DrawerClose {
    readonly variant = input<"solid" | "ghost" | "outline" | "icon">("ghost");
    readonly size = input<"xs" | "sm" | "md">("sm");
    readonly shape = input<"auto" | "square">("auto");
    readonly userClass = input<ClassValue>("", { alias: "class" });
    readonly #button = inject(Button);
    protected readonly classes = computed(() =>
        cn(
            clickable({
                variant: this.variant(),
                size: this.size(),
                shape: this.shape(),
                disabled: this.#button.disabled() || undefined,
            }),
            this.userClass(),
        ),
    );
}

/** Drawer's directives and components, for a component's `imports`. */
export const DRAWER = [
    DrawerRoot,
    DrawerTrigger,
    DrawerPortal,
    DrawerBackdrop,
    DrawerViewport,
    DrawerPopup,
    DrawerHandle,
    DrawerContent,
    DrawerHeader,
    DrawerBody,
    DrawerFooter,
    DrawerTitle,
    DrawerDescription,
    DrawerClose,
] as const;
