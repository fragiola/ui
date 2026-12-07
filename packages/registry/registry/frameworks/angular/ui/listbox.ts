import { Component, computed, Directive, input } from "@angular/core";
import {
    ListboxGroupLabel as ListboxGroupLabelPrimitive,
    ListboxGroup as ListboxGroupPrimitive,
    ListboxItemIndicator,
    ListboxItem as ListboxItemPrimitive,
    ListboxRoot as ListboxRootPrimitive,
    ListboxSeparator as ListboxSeparatorPrimitive,
} from "@fragiola/primitives-angular/listbox";
import { LucideCheck } from "@lucide/angular";
import { menu } from "#/families/menu";
import { cn } from "#/lib/cn";

// Listbox — a list of options that stays on the page, for one value or
// several (the APG listbox), in Angular (React's: ui/listbox.tsx): the focus
// moves to the options (a roving tab stop), the arrows, Home, End, Page Up
// and Page Down move it, typing jumps to a label, Space chooses; with
// `multiple`, Shift extends a range and Ctrl+A chooses every option. It
// submits, resets and validates in a form (`name`).
//
// Primitives-backed: Fragiola Primitives' Listbox on every base. It composes
// the menu family, the option lists' family: Root `menu.list` (the control
// box with a panel's radius), Item `menu.option` (lit by `selected`, with a
// check, `menu.itemIndicator`), GroupLabel `menu.label`, Separator
// `menu.separator`. Give the Root a height (`max-h-*`) to make it scroll;
// name it with `aria-label` or `aria-labelledby`.
//
//   <div fuiListboxRoot aria-labelledby="plan-label" defaultValue="team" name="plan">
//     <div fuiListboxGroup>
//       <div fuiListboxGroupLabel>Direct</div>
//       <div fuiListboxItem value="email">Email</div>
//     </div>
//     <div fuiListboxSeparator></div>
//   </div>

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** A part's own classes, merged with the consumer's `class`. */
@Directive({ host: { "[class]": "classes()" } })
abstract class ListboxPart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected abstract readonly own: ClassValue;
    protected readonly classes = computed(() => cn(this.own, this.userClass()));
}

/** Root — the list (`menu.list`): its value (`[(value)]`), `multiple`, `orientation`, `name`. */
@Directive({
    selector: "[fuiListboxRoot]",
    hostDirectives: [
        {
            directive: ListboxRootPrimitive,
            inputs: [
                "multiple",
                "value",
                "defaultValue",
                "selectionBehavior",
                "orientation",
                "loopFocus",
                "disabled",
                "name",
                "required",
            ],
            outputs: ["valueChange", "valueChangeDetails"],
        },
    ],
    host: { "data-slot": "listbox" },
})
export class ListboxRoot extends ListboxPart {
    protected readonly own = menu.list();
}

/**
 * Item — an option (`menu.option`): lit by `selected` with a check
 * (`menu.itemIndicator`), half of soft on hover, the ring inside when
 * focused.
 */
@Component({
    selector: "[fuiListboxItem]",
    imports: [ListboxItemIndicator, LucideCheck],
    hostDirectives: [
        {
            directive: ListboxItemPrimitive,
            inputs: ["value", "disabled", "label"],
        },
    ],
    host: { "data-slot": "listbox-item" },
    template: `<span *listboxItemIndicator data-slot="listbox-item-indicator" [class]="indicator"><svg lucideCheck></svg></span><ng-content />`,
})
export class ListboxItem extends ListboxPart {
    protected readonly own = menu.option();
    protected readonly indicator = menu.itemIndicator();
}

/** Group — a column of options, named by its GroupLabel. */
@Directive({
    selector: "[fuiListboxGroup]",
    hostDirectives: [ListboxGroupPrimitive],
    host: { "data-slot": "listbox-group" },
})
export class ListboxGroup extends ListboxPart {
    protected readonly own = "flex flex-col gap-px";
}

/** GroupLabel — a group's label (`menu.label`). */
@Directive({
    selector: "[fuiListboxGroupLabel]",
    hostDirectives: [{ directive: ListboxGroupLabelPrimitive, inputs: ["id"] }],
    host: { "data-slot": "listbox-group-label" },
})
export class ListboxGroupLabel extends ListboxPart {
    protected readonly own = menu.label();
}

/** Separator — a line between groups (`menu.separator`). */
@Directive({
    selector: "[fuiListboxSeparator]",
    hostDirectives: [ListboxSeparatorPrimitive],
    host: { "data-slot": "listbox-separator" },
})
export class ListboxSeparator extends ListboxPart {
    protected readonly own = menu.separator();
}

/** Listbox's directives and components, for a component's `imports`. */
export const LISTBOX = [
    ListboxRoot,
    ListboxItem,
    ListboxGroup,
    ListboxGroupLabel,
    ListboxSeparator,
] as const;
