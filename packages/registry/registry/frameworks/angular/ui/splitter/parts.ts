import { computed, Directive, input } from "@angular/core";
import {
    SplitterGroup as SplitterGroupPrimitive,
    SplitterPanel as SplitterPanelPrimitive,
    SplitterSeparator as SplitterSeparatorPrimitive,
} from "@fragiola/splitter-angular";
import { split } from "#/families/split";
import { cn } from "#/lib/cn";

// Splitter's parts, styled, in Angular (React's: ui/splitter/parts.tsx).
// Resizing (pointer, keyboard, double click), collapsing, constraints,
// nesting, RTL and the Window Splitter ARIA come from
// @fragiola/splitter-angular; appearance comes from the `split` family. Each
// part is a directive on the consumer's own element, composing the
// adapter's directive of the same name and only adding its member's classes:
// the adapter's inputs and outputs are forwarded under their names.
//
// One piece the package leaves to the app is a part here too: the Grip, a
// separator's content. The bare Separator stays a plain rule; the template
// puts a Grip in each one.
//
// The model API (createModel, commands, types, injectSplitter…) is not
// re-exported: it is imported from the package, the single source for it.

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** A part's own classes, merged with the consumer's `class`. */
@Directive({ host: { "[class]": "classes()" } })
abstract class SplitterPart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected abstract readonly own: ClassValue;
    protected readonly classes = computed(() => cn(this.own, this.userClass()));
}

/**
 * Group — the outermost group creates the model (unless given one); a group
 * inside a Panel nests in it. Its size is the consumer's. `[(layout)]`,
 * `(layoutCommit)` and the rest are the adapter's.
 */
@Directive({
    selector: "[fuiSplitterGroup]",
    hostDirectives: [
        {
            directive: SplitterGroupPrimitive,
            inputs: [
                "id",
                "orientation",
                "disabled",
                "model",
                "layout",
                "defaultLayout",
                "splitterRef",
                "keyboardStep",
                "resetOnDoubleClick",
            ],
            outputs: ["layoutChange", "layoutCommit"],
        },
    ],
    host: { "data-slot": "splitter-group" },
})
export class SplitterGroup extends SplitterPart {
    protected readonly own = split.group();
}

/** Panel — a panel of the enclosing group; its `id` is its DOM id. */
@Directive({
    selector: "[fuiSplitterPanel]",
    hostDirectives: [
        {
            directive: SplitterPanelPrimitive,
            inputs: [
                "id",
                "minSize",
                "maxSize",
                "defaultSize",
                "collapsible",
                "collapsedSize",
                "collapsedThreshold",
                "disabled",
                "groupResizeBehavior",
            ],
            outputs: ["resize", "collapse", "expand"],
        },
    ],
    host: { "data-slot": "splitter-panel" },
})
export class SplitterPanel extends SplitterPart {
    protected readonly own = split.panel();
}

/**
 * Separator — a separator has no name of its own (`role="separator"`):
 * "Resize" unless the consumer gives one — say what it resizes
 * (`aria-label="Resize the file tree"`).
 */
@Directive({
    selector: "[fuiSplitterSeparator]",
    hostDirectives: [
        {
            directive: SplitterSeparatorPrimitive,
            inputs: ["disabled", "resetOnDoubleClick"],
        },
    ],
    host: {
        "data-slot": "splitter-separator",
        "[attr.aria-label]": "ariaLabel()",
    },
})
export class SplitterSeparator extends SplitterPart {
    readonly ariaLabel = input("Resize", { alias: "aria-label" });
    protected readonly own = split.separator();
}

/**
 * Grip — a separator's grip, shown while it is hovered, dragged or focused.
 * Decorative: the separator carries the name and the values.
 */
@Directive({
    selector: "[fuiSplitterGrip]",
    host: { "data-slot": "splitter-grip", "aria-hidden": "true" },
})
export class SplitterGrip extends SplitterPart {
    protected readonly own = split.grip();
}
