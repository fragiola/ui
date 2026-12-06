import { computed, Directive, input } from "@angular/core";
import { cn } from "#/lib/cn";

// Kbd — a key, or a combination of keys, to press, in Angular (React's:
// ui/kbd.tsx, which says why a menu's shortcut is not a Kbd). No primitive,
// no family: the keyboard-hint type (`text-xs font-medium`, the badge's) on a
// key cap drawn with roles, a `line` stroke around a `soft` adornment, its
// text in `accent`. A field's addon and inset round a Kbd that is their
// direct child to the field's radius.
//
//   <kbd fuiKbd>K</kbd>                                    one key
//   <kbd fuiKbdGroup><kbd fuiKbd>⌘</kbd><kbd fuiKbd>K</kbd></kbd>   a combination

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

@Directive({
    selector: "[fuiKbd]",
    host: { "data-slot": "kbd", "[class]": "classes()" },
})
export class Kbd {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn(
            "inline-flex h-5 min-w-5 shrink-0 items-center justify-center gap-1",
            "rounded-sm border border-palette-line bg-palette-soft px-1",
            "font-sans text-xs font-medium text-palette-accent select-none",
            "[&_svg:not([class*='size-'])]:size-icon-xs",
            this.userClass(),
        ),
    );
}

@Directive({
    selector: "[fuiKbdGroup]",
    host: { "data-slot": "kbd-group", "[class]": "classes()" },
})
export class KbdGroup {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn("inline-flex items-center gap-1 font-sans", this.userClass()),
    );
}
