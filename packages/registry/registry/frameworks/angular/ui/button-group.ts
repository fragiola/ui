import { computed, Directive, input } from "@angular/core";
import { cn } from "#/lib/cn";

// Button Group — Clickables joined into one row, in Angular (React's:
// ui/button-group.tsx, which says how the join stays right in RTL). No
// primitive, no family: it only joins the Clickables you put in it, which
// keep their own look, focus ring and palette.
//
// It is a `role="group"` (name it with `aria-label`). Each button stays its
// own tab stop: a Button Group has no keyboard behaviour. A row of tools
// that is one tab stop with arrow-key navigation is a Toolbar.
//
//   <div fuiButtonGroupRoot aria-label="Month">   the row (`orientation`: horizontal, or vertical)
//   <div fuiButtonGroupSeparator></div>           a `line` rule between two solid buttons

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

@Directive({
    selector: "[fuiButtonGroupRoot]",
    host: {
        "data-slot": "button-group",
        role: "group",
        "[attr.data-orientation]": "orientation()",
        "[class]": "classes()",
    },
})
export class ButtonGroupRoot {
    readonly orientation = input<"horizontal" | "vertical">("horizontal");
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn(
            "group/button-group flex w-fit items-stretch",
            "*:focus-visible:relative *:focus-visible:z-10",
            "data-[orientation=horizontal]:[&>*:not(:first-child)]:rounded-s-none",
            "data-[orientation=horizontal]:[&>*:not(:first-child)]:border-s-0",
            "data-[orientation=horizontal]:[&>*:not(:last-child)]:rounded-e-none",
            "data-[orientation=vertical]:flex-col",
            "data-[orientation=vertical]:[&>*:not(:first-child)]:rounded-t-none",
            "data-[orientation=vertical]:[&>*:not(:first-child)]:border-t-0",
            "data-[orientation=vertical]:[&>*:not(:last-child)]:rounded-b-none",
            this.userClass(),
        ),
    );
}

@Directive({
    selector: "[fuiButtonGroupSeparator]",
    host: {
        "data-slot": "button-group-separator",
        "aria-hidden": "true",
        "[class]": "classes()",
    },
})
export class ButtonGroupSeparator {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn(
            "shrink-0 self-stretch bg-palette-line",
            "group-data-[orientation=horizontal]/button-group:w-px",
            "group-data-[orientation=vertical]/button-group:h-px",
            this.userClass(),
        ),
    );
}

/** Button Group's directives, for a component's `imports`. */
export const BUTTON_GROUP = [ButtonGroupRoot, ButtonGroupSeparator] as const;
