import { computed, Directive, inject, input } from "@angular/core";
import {
    type ListboxVirtualItem,
    ListboxVirtualRoot as ListboxVirtualRootPrimitive,
    ListboxVirtualRow as ListboxVirtualRowPrimitive,
} from "@fragiola/primitives-angular/listbox-virtual";
import { menu } from "#/families/menu";
import { cn } from "#/lib/cn";
import { ListboxItem } from "#/ui/listbox";

// Listbox Virtual — a Listbox of thousands of options that renders only the
// ones in view, in Angular (React's: ui/listbox-virtual.tsx; spec/
// virtual-lists.md): the keys, the typeahead, the ranges and the form value
// still reach every option, each option carries its place in the set
// (`aria-setsize`, `aria-posinset`), and `(loadMore)` asks for the next page
// when the last row comes into view.
//
// Primitives-backed, like Listbox, and its twin: the Root is `menu.list` and
// the options are Listbox's Item (`menu.option`), so the two look the same.
// The Root takes `items` (`{ value, label, disabled? }`) and renders its
// rows (`rows()`, through `exportAs`); each is a `fuiListboxItem` that
// Fragiola Primitives' row directive marks (`[fuiListboxVirtualRow]`: its
// place in the set, `data-index`, its room as margins). React's function
// child returns the item, which the primitive marks; an Angular item takes
// the row through that directive, so the Item stays Listbox's. A virtual
// list is flat (no groups) and vertical, and scrolls itself: give it a
// height (`max-h-80`).
//
//   <div fuiListboxVirtualRoot #list="fuiListboxVirtualRoot" [items]="customers" class="max-h-72">
//     @for (row of list.rows(); track row.index) {
//       <div fuiListboxItem [fuiListboxVirtualRow]="row" [value]="row.item.value">{{ row.item.label }}</div>
//     }
//   </div>

export type { ListboxVirtualItem };

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/**
 * Root — the list (`menu.list`) over `items`: `[(value)]`, `multiple`,
 * `name`, `(loadMore)` and the virtualizer's inputs are the primitive's.
 * `rows()` are the rows to render (`#list="fuiListboxVirtualRoot"`).
 */
@Directive({
    selector: "[fuiListboxVirtualRoot]",
    exportAs: "fuiListboxVirtualRoot",
    hostDirectives: [
        {
            directive: ListboxVirtualRootPrimitive,
            inputs: [
                "items",
                "multiple",
                "value",
                "defaultValue",
                "selectionBehavior",
                "loopFocus",
                "disabled",
                "name",
                "required",
                "itemSize",
                "measure",
                "overscan",
                "loading",
            ],
            outputs: ["valueChange", "valueChangeDetails", "loadMore"],
        },
    ],
    host: { "data-slot": "listbox", "[class]": "classes()" },
})
export class ListboxVirtualRoot {
    readonly #root = inject(ListboxVirtualRootPrimitive);
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn(menu.list(), this.userClass()),
    );
    /** The rows to render: `@for (row of list.rows(); track row.index)`. */
    readonly rows = () => this.#root.rows();
}

/** Row — binds a `fuiListboxItem` to its row: Fragiola Primitives marks it. */
@Directive({
    selector: "[fuiListboxVirtualRow]",
    hostDirectives: [
        {
            directive: ListboxVirtualRowPrimitive,
            inputs: ["listboxVirtualRow: fuiListboxVirtualRow"],
        },
    ],
})
export class ListboxVirtualRow {}

/** Listbox Virtual's directives and components, for a component's `imports`. */
export const LISTBOX_VIRTUAL = [
    ListboxVirtualRoot,
    ListboxItem,
    ListboxVirtualRow,
] as const;
