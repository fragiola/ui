import {
    booleanAttribute,
    computed,
    Directive,
    ElementRef,
    inject,
    input,
} from "@angular/core";
import { clickable } from "#/atoms/clickable";
import { layer } from "#/families/layer";
import { TemplatePart } from "#/lib/base";
import { cn } from "#/lib/cn";

// Layer parts, in Angular (React's: families/layer/parts.tsx): what Dialog,
// AlertDialog and Drawer share. React's `createLayerParts(P)` returns
// components over a dialog namespace; Angular compiles its directives ahead
// of time, so the factory is this file's part classes (families/menu/parts.ts
// says why): each holds a part's look, and an item declares one directive
// per part, extending it, with its own namespace's primitive in
// `hostDirectives`.
//
// Content renders its own markup (the popup and its close affordance), so
// an item's Content is a component on the consumer's element, which is the
// item's positioning wrapper (dialog's `fixed inset-0` grid); the popup is
// inside it. Portal is a directive on the consumer's `<ng-template>`: the
// layer's children are created when it opens.

/** What a consumer's `class` may be: what cn() takes. */
export type ClassValue = Parameters<typeof cn>[number];

/** Text.Heading's (h2) and Text.Paragraph's own classes (atoms/text): React renders Title and Description through them. */
const TEXT_HEADING_H2 = "font-semibold text-palette-contrast text-xl";
const TEXT_PARAGRAPH = "text-palette-contrast text-sm";

/** A styled part: the consumer's `class` merged with the part's own. */
@Directive({ host: { "[class]": "classes()" } })
export abstract class LayerStyledPart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected abstract readonly own: ClassValue;
    protected readonly classes = computed(() => cn(this.own, this.userClass()));
}

/** Backdrop — the scrim under the layer. */
@Directive({ host: { "data-slot": "layer-backdrop" } })
export abstract class LayerBackdropPart extends LayerStyledPart {
    protected readonly own: ClassValue = layer.backdrop();
}

@Directive({ host: { "data-slot": "layer-header" } })
export abstract class LayerHeaderPart extends LayerStyledPart {
    protected readonly own: ClassValue = layer.header();
}

@Directive({ host: { "data-slot": "layer-body" } })
export abstract class LayerBodyPart extends LayerStyledPart {
    protected readonly own: ClassValue = layer.body();
}

@Directive({ host: { "data-slot": "layer-footer" } })
export abstract class LayerFooterPart extends LayerStyledPart {
    protected readonly own: ClassValue = layer.footer();
}

/** Title — Text.Heading's look (h2) under the family's. */
@Directive({ host: { "data-slot": "layer-title" } })
export abstract class LayerTitlePart extends LayerStyledPart {
    protected readonly own: ClassValue = cn(TEXT_HEADING_H2, layer.title());
}

/** Description — Text.Paragraph's look under the family's. */
@Directive({ host: { "data-slot": "layer-description" } })
export abstract class LayerDescriptionPart extends LayerStyledPart {
    protected readonly own: ClassValue = cn(
        TEXT_PARAGRAPH,
        layer.description(),
    );
}

/**
 * Close — closes the layer: Clickable.Button's surface, ghost and small
 * unless `variant` and `size` say otherwise (React's `render` replaces the
 * whole button; here the button is the consumer's element, so its look is
 * the part's inputs). The item composes its namespace's Close and
 * Fragiola Primitives' Button through `hostDirectives`.
 */
@Directive({ host: { "data-slot": "layer-close" } })
export abstract class LayerClosePart extends LayerStyledPart {
    readonly variant = input<"solid" | "ghost" | "outline" | "icon">("ghost");
    readonly size = input<"xs" | "sm" | "md">("sm");
    readonly shape = input<"auto" | "square">("auto");
    readonly disabled = input(false, { transform: booleanAttribute });
    protected get own(): ClassValue {
        return clickable({
            variant: this.variant(),
            size: this.size(),
            shape: this.shape(),
            disabled: this.disabled() || undefined,
        });
    }
}

/**
 * Content — the popup, with the close affordance (`showClose`, on by
 * default; AlertDialog turns it off). A component: the item's template is
 * `layerTemplates(prefix).content`, its host the consumer's element.
 */
@Directive()
export abstract class LayerContentPart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    /** Whether to render the close affordance: a boolean that toggles a part, not a style variant. */
    readonly showClose = input(true, { transform: booleanAttribute });
    /** The popup's `data-slot` (React's Content takes the item's own). */
    protected readonly marks: { "data-slot": string } = {
        "data-slot": "layer-content",
    };
    /** Classes the item adds to the popup's, under the consumer's. */
    protected readonly extra: ClassValue = "";
    protected readonly panel = computed(() =>
        cn(
            layer.panel(),
            "duration-200 data-starting-style:scale-95 data-ending-style:scale-95",
            this.extra,
            this.userClass(),
        ),
    );
    /** The consumer's element: the item's positioning wrapper. */
    protected readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
}

/** Portal — the layer's portal and its wrapper, around the consumer's `<ng-template>`. */
@Directive()
export abstract class LayerPortalPart extends TemplatePart {
    readonly container = input<HTMLElement | null | undefined>(undefined);
    readonly keepMounted = input(false, { transform: booleanAttribute });
    /** The wrapper's classes: the consumer's `class`, as React passes its props to it. */
    readonly userClass = input<ClassValue>("", { alias: "class" });
    readonly classes = computed(() => cn(this.userClass()) || null);
    readonly options = computed(() => ({
        container: this.container() ?? undefined,
        keepMounted: this.keepMounted(),
    }));
    /** The wrapper's `data-slot`, the item's own (`dialog-portal`). */
    abstract readonly marks: { "data-slot": string };
}

/**
 * The templates of the parts that render markup, for a namespace's
 * directives (`dialog` → `dialogPopup`, `dialogClose`, `dialogPortal`). The
 * Content's template is its own component's (it reads the part's fields;
 * its item imports its Popup and Close, ClickableButton and LucideX); the
 * Portal's frame reads its part as `portal` (`inject(LayerPortalPart)`).
 */
export function layerTemplates(prefix: string) {
    return {
        content: `<div ${prefix}Popup [attr.data-slot]="marks['data-slot']" [class]="panel()">@if (showClose()) {<button ${prefix}Close fuiClickableButton variant="icon" shape="square" size="sm" aria-label="Close" class="absolute top-4 end-4"><svg lucideX></svg></button>}<ng-content /></div>`,
        portal: `<ng-container *${prefix}Portal="portal.options()"><div [attr.data-slot]="portal.marks['data-slot']" [attr.class]="portal.classes()"><ng-container [ngTemplateOutlet]="portal.template" /></div></ng-container>`,
    };
}
