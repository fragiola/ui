import {
    booleanAttribute,
    computed,
    Directive,
    inject,
    input,
} from "@angular/core";
import { Button } from "@fragiola/primitives-angular/button";
import { tv } from "tailwind-variants";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";

// Clickable — the button surface, in Angular (React's:
// atoms/clickable/index.tsx, which says why there is no tone prop and why
// size and shape stay orthogonal). Three directives on the consumer's own
// element, which is Angular's `render`:
//
//   <button fuiClickableButton variant="outline">   Fragiola Primitives' Button
//   <a fuiClickableLink href="/docs">               a link; a router's too:
//   <a routerLink="/docs" fuiClickableLink>         the element is the consumer's
//   <a fuiClickableExternalLink href="https://…">   target="_blank", rel="noreferrer noopener"
//
// Tone is a palette class from outside: `class="palette-danger"`, merged
// with the surface through cn().

export const clickable = tv({
    base: [
        foundation.focus(),
        `
        inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-control
        text-sm font-medium transition-colors duration-150
        [&_svg:not([class*='size-'])]:size-icon
    `,
    ],
    variants: {
        variant: {
            solid: "bg-palette-base text-palette-contrast hover:bg-palette-base-hover",
            ghost: ["bg-transparent text-palette-accent", foundation.hover()],
            outline: [foundation.box(), foundation.hover()],
            icon: ["bg-transparent text-palette-accent", foundation.hover()],
        },
        size: {
            xs: "h-4 px-2",
            sm: "h-8 px-3",
            md: "h-control px-4",
        },
        shape: {
            auto: "",
            square: "px-0 aspect-square",
        },
        disabled: {
            true: "pointer-events-none opacity-50 **:pointer-events-none",
        },
    },
    defaultVariants: {
        variant: "solid",
        size: "md",
        shape: "auto",
    },
});

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** Clickable's axes (none is colour: tone is a palette class). */
@Directive()
abstract class ClickableSurface {
    readonly variant = input<"solid" | "ghost" | "outline" | "icon">();
    readonly size = input<"xs" | "sm" | "md">();
    readonly shape = input<"auto" | "square">();
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected abstract isDisabled(): boolean;
    protected readonly classes = computed(() =>
        cn(
            clickable({
                variant: this.variant(),
                size: this.size(),
                shape: this.shape(),
                disabled: this.isDisabled() || undefined,
            }),
            this.userClass(),
        ),
    );
}

/** Clickable.Button: Fragiola Primitives' Button with Clickable's surface. */
@Directive({
    selector: "[fuiClickableButton]",
    hostDirectives: [
        {
            directive: Button,
            inputs: [
                "disabled",
                "focusableWhenDisabled",
                "nativeButton",
                "type",
            ],
        },
    ],
    host: { "data-slot": "clickable-button", "[class]": "classes()" },
})
export class ClickableButton extends ClickableSurface {
    private readonly button = inject(Button);
    protected isDisabled(): boolean {
        return this.button.disabled();
    }
}

/** Clickable.Link: the consumer's anchor (or router link) with Clickable's surface. */
@Directive({
    selector: "[fuiClickableLink]",
    host: { "[class]": "classes()" },
})
export class ClickableLink extends ClickableSurface {
    readonly disabled = input(false, { transform: booleanAttribute });
    protected isDisabled(): boolean {
        return this.disabled();
    }
}

/** Clickable.ExternalLink: Clickable.Link with the outbound defaults, which `target` and `rel` override. */
@Directive({
    selector: "[fuiClickableExternalLink]",
    host: {
        "[class]": "classes()",
        "[attr.target]": "target()",
        "[attr.rel]": "rel()",
    },
})
export class ClickableExternalLink extends ClickableSurface {
    readonly disabled = input(false, { transform: booleanAttribute });
    readonly target = input("_blank");
    readonly rel = input("noreferrer noopener");
    protected isDisabled(): boolean {
        return this.disabled();
    }
}

/** Clickable's directives, for a component's `imports`. */
export const CLICKABLE = [
    ClickableButton,
    ClickableLink,
    ClickableExternalLink,
] as const;
