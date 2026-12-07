import { computed, Directive, input } from "@angular/core";
import {
    ToolbarButton as ToolbarButtonPrimitive,
    ToolbarGroup as ToolbarGroupPrimitive,
    ToolbarInput as ToolbarInputPrimitive,
    ToolbarLink as ToolbarLinkPrimitive,
    ToolbarRoot as ToolbarRootPrimitive,
    ToolbarSeparator as ToolbarSeparatorPrimitive,
} from "@fragiola/primitives-angular/toolbar";
import { clickable } from "#/atoms/clickable";
import { field } from "#/families/field";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";
import { Toggle } from "#/ui/toggle";

// Toolbar — a row (or a column) of controls with ONE tab stop, in Angular
// (React's: ui/toolbar.tsx): the arrows move between its buttons, links and
// inputs (the APG toolbar, roving focus, RTL swapping Left and Right).
// Fragiola Primitives' Toolbar provides the behaviour. It composes what
// exists and adds no family:
//
//   <div fuiToolbarRoot aria-label="Formatting">      a panel (`foundation.panel`), a 4px inner gap
//     <div fuiToolbarGroup aria-label="History">      the tools that belong together, a gap apart
//       <button fuiToolbarButton aria-label="Undo">   a small ghost Clickable; a menu's trigger
//                                                     goes on the same element (fuiDropdownMenuTrigger)
//     <div fuiToolbarSeparator></div>                 a 1px `line` rule across the toolbar's axis
//     <button fuiToolbarToggle shape="square">        a small Toggle, alone or in a ToggleGroup
//     <input fuiToolbarInput />                       a bare field control, in a fuiFieldRow / fuiFieldBody
//     <a fuiToolbarLink href="#help">Help</a>         the small ghost Clickable, an `<a>`
//   </div>

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

const tool = clickable({ variant: "ghost", size: "sm" });

/** A part's own classes, merged with the consumer's `class`. */
@Directive()
abstract class ToolbarPart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected abstract readonly own: ClassValue;
    protected readonly classes = computed(() => cn(this.own, this.userClass()));
}

@Directive({
    selector: "[fuiToolbarRoot]",
    hostDirectives: [
        {
            directive: ToolbarRootPrimitive,
            inputs: ["orientation", "loopFocus", "disabled"],
        },
    ],
    host: { "data-slot": "toolbar", "[class]": "classes()" },
})
export class ToolbarRoot extends ToolbarPart {
    protected readonly own = cn(
        foundation.panel(),
        "flex w-fit items-center gap-1 p-1 data-[orientation=vertical]:flex-col",
    );
}

@Directive({
    selector: "[fuiToolbarButton]",
    hostDirectives: [
        {
            directive: ToolbarButtonPrimitive,
            inputs: [
                "disabled",
                "focusableWhenDisabled",
                "nativeButton",
                "type",
            ],
        },
    ],
    host: { "data-slot": "toolbar-button", "[class]": "classes()" },
})
export class ToolbarButton extends ToolbarPart {
    protected readonly own = cn(tool, foundation.disabled());
}

/**
 * Toggle — a small Toggle that is one of the toolbar's items: Fragiola
 * Primitives' toolbar reaches it with its roving focus, in a ToggleGroup
 * too. It is Toggle (its primitive, inputs and look), `sm` by default.
 */
@Directive({
    selector: "[fuiToolbarToggle]",
    host: { "data-slot": "toolbar-toggle" },
})
export class ToolbarToggle extends Toggle {
    override readonly size = input<"xs" | "sm" | "md" | undefined>("sm");
}

@Directive({
    selector: "[fuiToolbarLink]",
    hostDirectives: [ToolbarLinkPrimitive],
    host: { "data-slot": "toolbar-link", "[class]": "classes()" },
})
export class ToolbarLink extends ToolbarPart {
    protected readonly own = tool;
}

/** Input — a bare field control (rule 3): it carries no box, so put it in a fuiFieldRow / fuiFieldBody. */
@Directive({
    selector: "[fuiToolbarInput]",
    hostDirectives: [
        {
            directive: ToolbarInputPrimitive,
            inputs: ["disabled", "focusableWhenDisabled"],
        },
    ],
    host: { "data-slot": "toolbar-input", "[class]": "classes()" },
})
export class ToolbarInput extends ToolbarPart {
    protected readonly own = cn(field.control(), "py-1");
}

@Directive({
    selector: "[fuiToolbarGroup]",
    hostDirectives: [
        { directive: ToolbarGroupPrimitive, inputs: ["disabled"] },
    ],
    host: { "data-slot": "toolbar-group", "[class]": "classes()" },
})
export class ToolbarGroup extends ToolbarPart {
    protected readonly own =
        "flex items-center gap-1 data-[orientation=vertical]:flex-col";
}

@Directive({
    selector: "[fuiToolbarSeparator]",
    hostDirectives: [ToolbarSeparatorPrimitive],
    host: { "data-slot": "toolbar-separator", "[class]": "classes()" },
})
export class ToolbarSeparator extends ToolbarPart {
    protected readonly own = cn(
        "shrink-0 bg-palette-line",
        "data-[orientation=vertical]:mx-1 data-[orientation=vertical]:h-5 data-[orientation=vertical]:w-px",
        "data-[orientation=horizontal]:my-1 data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-5",
    );
}

/** Toolbar's directives, for a component's `imports`. */
export const TOOLBAR = [
    ToolbarRoot,
    ToolbarButton,
    ToolbarToggle,
    ToolbarLink,
    ToolbarInput,
    ToolbarGroup,
    ToolbarSeparator,
] as const;
