import { NgTemplateOutlet } from "@angular/common";
import {
    Component,
    computed,
    contentChild,
    input,
    output,
    TemplateRef,
} from "@angular/core";
import type { DragSpace } from "@fragiola/dnd-angular";
import {
    arrayMove,
    type SortAccepts,
    type SortEndEvent,
    type SortStrategy,
} from "@fragiola/dnd-angular/sortable";
import { cn } from "#/lib/cn";
import {
    DndDragHandle,
    DndItem,
    DndList,
    DndSortable,
    DndSortableGroup,
} from "../parts";

// Dnd.Template.Simple, in Angular (React's: ui/dnd/templates/simple.tsx) —
// a sortable list in one element, so a page does not assemble the parts
// every time:
//
//   <div fuiDndTemplateSimple
//       [items]="tasks()"
//       [itemKey]="keyOf"
//       [itemLabel]="titleOf"
//       (reorder)="tasks.set($event)"
//       aria-label="Launch tasks">
//     <ng-template let-task>{{ task.title }}</ng-template>
//   </div>
//
// A List marked as its group's container, then each item as a Sortable Item
// — a drag handle at its inline start, then the content the consumer's
// `<ng-template let-item>` gives (its label without one). Sorted by pointer,
// touch and the keyboard (on the handle: Space or Enter grabs, the arrows
// move it slot by slot, Space or Enter drops, Escape cancels); the
// neighbours glide aside. It is assembled from the DND parts and nothing
// else: a list that outgrows it (several lists, an overlay, actions in a
// row) copies this file and edits the parts. Other templates are examples to
// copy, never registry code.
//
// The template rules (the same as Input.Template.Simple):
// 1. No style of its own — no class, no tv(), nothing beyond the parts.
// 2. No appearance inputs — no variant, size, color, density.
// 3. One class, going to the main piece (the List): the palette channel.
//
// Forbidden: itemProps / any *Props bag. Inputs stay flat.
//
// Ceiling of 7; it uses 7, as React's: items, the `reorder` output (React's
// onReorder: the new order), the item template (React's children: an item's
// content), itemKey (an item's id), itemLabel (an item's name), handle (drag
// from a grip, or from the whole row) and class. The group's own options —
// group, strategy, scope, space, disabled, accepts, data — are behaviour,
// forwarded to the group (the items get the same group, strategy, scope,
// space and disabled), not template configuration; `aria-label` names the
// List. The component's own element is `contents`: the List is the box, as
// React's SortableGroup marks its List child, and it gets its own group name
// when none is given (React's useId), which an Angular directive's required
// input could not. It sorts within its one list: a move from or into another
// group is left alone (compose the parts for a board).
//
// Names: each item is named by its label (its key without `itemLabel`), its
// handle "Move <label>". The words announced while sorting stay the app's
// (the package's contract): listen with injectDragMonitor.

type Key = string | number;

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

function keyOf(item: unknown): Key {
    if (typeof item === "string" || typeof item === "number") return item;
    return (item as { id: Key }).id;
}

/** Each template's own group name, when none is given. */
let groups = 0;

@Component({
    selector: "[fuiDndTemplateSimple]",
    imports: [
        DndSortableGroup,
        DndList,
        DndSortable,
        DndItem,
        DndDragHandle,
        NgTemplateOutlet,
    ],
    host: { class: "contents", "[attr.aria-label]": "null" },
    template: `
        <div
            fuiDndList
            [fuiDndSortableGroup]="name()"
            [strategy]="strategy()"
            [scope]="scope()"
            [space]="space()"
            [disabled]="disabled()"
            [accepts]="accepts()"
            [data]="data()"
            role="list"
            [attr.aria-label]="ariaLabel() ?? null"
            [class]="listClass()"
        >
            @for (item of items(); track keyFor(item); let index = $index) {
                @let label = labelOf(item);
                <div
                    fuiDndItem
                    [fuiDndSortable]="keyFor(item)"
                    [index]="index"
                    [group]="name()"
                    [strategy]="strategy()"
                    [scope]="scope()"
                    [space]="space()"
                    [disabled]="disabled()"
                    (sortEnd)="onSortEnd($event)"
                    role="listitem"
                    [attr.aria-label]="label"
                >
                    @if (handle()) {
                        <button type="button" fuiDndDragHandle [aria-label]="'Move ' + label"></button>
                    }
                    @if (content(); as template) {
                        <ng-container [ngTemplateOutlet]="template" [ngTemplateOutletContext]="{ $implicit: item }" />
                    } @else {
                        {{ label }}
                    }
                </div>
            }
        </div>
    `,
})
export class DndTemplateSimple<T = unknown> {
    /** The list, in its order. */
    readonly items = input.required<readonly T[]>();
    /** An item's id (default: the item itself when it is a string or a number, else its `id`). */
    readonly itemKey = input<(item: T) => Key>(keyOf);
    /** An item's name: its accessible name and its handle's (default: its key). */
    readonly itemLabel = input<(item: T) => string>();
    /** Whether an item drags from a grip at its start (default) or from anywhere on it. */
    readonly handle = input(true);
    readonly userClass = input<ClassValue>("", { alias: "class" });
    /** The list's name. */
    readonly ariaLabel = input<string>(undefined, { alias: "aria-label" });
    /** The list's group name (default: one of its own): the group's, forwarded. */
    readonly group = input<string>();
    readonly strategy = input<SortStrategy>();
    readonly scope = input<string>();
    readonly space = input<DragSpace>();
    readonly disabled = input<boolean>();
    readonly accepts = input<SortAccepts>();
    readonly data = input<unknown>();
    /** The list in its new order, after a drop that moved an item. */
    readonly reorder = output<T[]>();

    /** What an item shows, after its handle (default: its label): `<ng-template let-item>`. */
    protected readonly content = contentChild(TemplateRef);
    readonly #own = `fui-dnd-${++groups}`;
    protected readonly name = computed(() => this.group() ?? this.#own);
    protected readonly listClass = computed(() => cn(this.userClass()));

    protected keyFor(item: T): Key {
        return this.itemKey()(item);
    }

    protected labelOf(item: T): string {
        return this.itemLabel()?.(item) ?? String(this.keyFor(item));
    }

    protected onSortEnd(event: SortEndEvent): void {
        const name = this.name();
        if (
            event.canceled ||
            event.from.group !== name ||
            event.to.group !== name ||
            event.from.index === event.to.index
        ) {
            return;
        }
        this.reorder.emit(
            arrayMove(this.items(), event.from.index, event.to.index),
        );
    }
}
