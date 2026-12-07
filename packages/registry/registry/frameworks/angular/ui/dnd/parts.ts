import { NgTemplateOutlet } from "@angular/common";
import {
    Component,
    computed,
    Directive,
    ElementRef,
    inject,
    input,
    type OnInit,
} from "@angular/core";
import {
    type DragOperation,
    DndDragOverlay as DragOverlayPrimitive,
    type DragSpace,
} from "@fragiola/dnd-angular";
import {
    DndDraggable as DraggablePrimitive,
    DndDragHandle as DragHandlePrimitive,
} from "@fragiola/dnd-angular/draggable";
import { DndDroppable as DroppablePrimitive } from "@fragiola/dnd-angular/droppable";
import {
    DndSortableGroup as SortableGroupPrimitive,
    DndSortable as SortablePrimitive,
} from "@fragiola/dnd-angular/sortable";
import { DndSwappable as SwappablePrimitive } from "@fragiola/dnd-angular/swappable";
import { LucideGripVertical } from "@lucide/angular";
import { drag } from "#/families/drag";
import { TemplatePart } from "#/lib/base";
import { cn } from "#/lib/cn";

// DnD's parts, styled, in Angular (React's: ui/dnd/parts.tsx, which says
// what each one adds). Dragging by pointer and keyboard, sorting, swapping,
// drop targets, the overlay, auto-scroll and RTL come from
// @fragiola/dnd-angular; appearance comes from the `drag` family. Each part
// is a directive on the consumer's own element over the package's directive
// of the same name (imported from its own entry: `/draggable`, `/droppable`,
// `/sortable`, `/swappable`; the overlay from the root), composed through
// `hostDirectives` with its inputs and outputs forwarded, and adds only its
// member's classes, merged with the consumer's `class`:
//
//   <div fuiDndItem [fuiDndSortable]="task.id" [index]="$index" group="todo" (sortEnd)="move($event)">
//     <button type="button" fuiDndDragHandle aria-label="Move Report"></button>
//     Report
//   </div>
//
// The part's id is its selector's value (`[fuiDndDraggable]="file.id"`), as
// the package's (`[dndDraggable]`). The package's directives add no element,
// so the classes land on the consumer's element, beside any other part's (an
// Item, a Sortable and a DragHandle stack on one element as React's wrappers
// merge onto one child). A part's state is the package's, through its
// exportAs (`#card="fuiDndSortable"`, then `card.state().dragging`): React's
// function `className` is a binding of the consumer's (`[class.…]`), and
// the Droppable's danger member follows its state here as in React.
//
// Two pieces the package leaves to the app are parts here too: a List and an
// Item, plain elements wearing their member — what Template.Simple sorts.
//
// The model API (arrayMove, moveBetween, swapItems, the strategies,
// injectDragMonitor, injectDragSpace, createDragSpace, the types) is not
// re-exported: it is imported from the package, the single source for it.

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** A part's own classes, merged with the consumer's `class`. */
@Directive()
abstract class DndPart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected abstract own(): ClassValue;
    protected readonly classes = computed(() =>
        cn(this.own(), this.userClass()),
    );
}

// A source's member, then `placeholder` when an overlay shows it instead
// (`[translate]="false"`): it stays in place, dimmed, with no lift.
function sourceClass(member: string, translate: boolean | undefined) {
    return translate === false ? cn(member, drag.placeholder()) : member;
}

/**
 * Makes the consumer's element draggable, by pointer and keyboard (Space or
 * Enter, the arrows, Escape). Name it (`aria-label`, or its text).
 */
@Directive({
    selector: "[fuiDndDraggable]",
    exportAs: "fuiDndDraggable",
    hostDirectives: [
        {
            directive: DraggablePrimitive,
            inputs: [
                "dndDraggable: fuiDndDraggable",
                "type",
                "data",
                "scope",
                "space",
                "disabled",
                "activation",
                "keyboard",
                "autoScroll",
                "collision",
                "translate",
                "describedBy",
            ],
            outputs: ["dragStart", "dragMove", "dragEnd", "dragCancel"],
        },
    ],
    host: { "[class]": "classes()" },
})
export class DndDraggable extends DndPart {
    readonly #primitive = inject(DraggablePrimitive);
    /** The source's state: `dragging`, `disabled`. */
    readonly state = this.#primitive.state;
    protected own() {
        return sourceClass(drag.draggable(), this.#primitive.translate());
    }
}

/**
 * Makes the consumer's element a drop target. A source it refuses turns it
 * danger, from its state: a palette takes no Tailwind variant
 * (families/drag.ts). The danger member comes last, so a palette class the
 * consumer gives (the palette channel) does not swallow it.
 */
@Directive({
    selector: "[fuiDndDroppable]",
    exportAs: "fuiDndDroppable",
    hostDirectives: [
        {
            directive: DroppablePrimitive,
            inputs: [
                "dndDroppable: fuiDndDroppable",
                "data",
                "scope",
                "space",
                "accepts",
                "disabled",
            ],
            outputs: ["dragEnter", "dragOver", "dragLeave", "drop"],
        },
    ],
    host: { "[class]": "classes()" },
})
export class DndDroppable {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    /** The target's state: `over`, `active`, `refused`, `disabled`. */
    readonly state = inject(DroppablePrimitive).state;
    protected readonly classes = computed(() =>
        cn(
            drag.droppable(),
            this.userClass(),
            this.state().refused && drag.refused(),
        ),
    );
}

/**
 * Makes the consumer's element an item of its `group`'s list. A list needs
 * no container part; SortableGroup marks one when the list must take items
 * while empty, or at its end.
 */
@Directive({
    selector: "[fuiDndSortable]",
    exportAs: "fuiDndSortable",
    hostDirectives: [
        {
            directive: SortablePrimitive,
            inputs: [
                "dndSortable: fuiDndSortable",
                "index",
                "group",
                "type",
                "data",
                "scope",
                "space",
                "disabled",
                "accepts",
                "strategy",
                "activation",
                "autoScroll",
                "translate",
                "describedBy",
            ],
            outputs: ["sortStart", "sortOver", "sortEnd"],
        },
    ],
    host: { "[class]": "classes()" },
})
export class DndSortable extends DndPart {
    readonly #primitive = inject(SortablePrimitive);
    /** The item's state: `dragging`, `sorting`, `disabled`. */
    readonly state = this.#primitive.state;
    protected own() {
        return sourceClass(drag.sortable(), this.#primitive.translate());
    }
}

/** Marks the consumer's element as its group's container (`[fuiDndSortableGroup]="'todo'"`). */
@Directive({
    selector: "[fuiDndSortableGroup]",
    exportAs: "fuiDndSortableGroup",
    hostDirectives: [
        {
            directive: SortableGroupPrimitive,
            inputs: [
                "dndSortableGroup: fuiDndSortableGroup",
                "scope",
                "space",
                "data",
                "disabled",
                "accepts",
                "strategy",
            ],
        },
    ],
    host: { "[class]": "classes()" },
})
export class DndSortableGroup extends DndPart {
    /** The group's state: `sorting`, `disabled`. */
    readonly state = inject(SortableGroupPrimitive).state;
    protected own() {
        return drag.sortableGroup();
    }
}

/**
 * Makes the consumer's element an item that swaps places with the items of
 * its `group`.
 */
@Directive({
    selector: "[fuiDndSwappable]",
    exportAs: "fuiDndSwappable",
    hostDirectives: [
        {
            directive: SwappablePrimitive,
            inputs: [
                "dndSwappable: fuiDndSwappable",
                "index",
                "group",
                "type",
                "data",
                "scope",
                "space",
                "disabled",
                "accepts",
                "activation",
                "autoScroll",
                "translate",
                "describedBy",
            ],
            outputs: ["swap"],
        },
    ],
    host: { "[class]": "classes()" },
})
export class DndSwappable extends DndPart {
    readonly #primitive = inject(SwappablePrimitive);
    /** The item's state: `dragging`, `swapTarget`, `disabled`. */
    readonly state = this.#primitive.state;
    protected own() {
        return sourceClass(drag.swappable(), this.#primitive.translate());
    }
}

/**
 * Inside a draggable, sortable or swappable element, the only place its
 * drag starts, and its tab stop: the consumer's element, a grip button
 * (`<button type="button" fuiDndDragHandle>`) whose icon is a vertical grip
 * unless it has content of its own. Named "Move" unless the consumer names
 * it (`aria-label`): say what it moves ("Move Report").
 */
@Component({
    selector: "[fuiDndDragHandle]",
    exportAs: "fuiDndDragHandle",
    imports: [LucideGripVertical],
    hostDirectives: [
        { directive: DragHandlePrimitive, inputs: ["describedBy"] },
    ],
    host: {
        "data-slot": "dnd-drag-handle",
        "[attr.aria-label]": "label()",
        "[class]": "classes()",
    },
    template: `<ng-content><svg lucideGripVertical aria-hidden="true"></svg></ng-content>`,
})
export class DndDragHandle extends DndPart {
    /** The handle's name (default "Move"): say what it moves ("Move Report"). */
    readonly label = input<string>("Move", { alias: "aria-label" });
    /** Its source's state: `dragging`, `disabled`. */
    readonly state = inject(DragHandlePrimitive).state;
    protected own() {
        return drag.handle();
    }
}

/** What an overlay's template receives: the drag in progress (`let-operation`). */
type DragOverlayContext = {
    readonly $implicit: DragOperation;
    readonly operation: DragOperation;
};

/**
 * Names the overlay's box (`data-slot`): the package renders the box itself
 * and takes only its class, so the marker, an anchor at the top of the
 * box's content, names its parent once the box holds it.
 */
@Directive({ selector: "[fuiDndDragOverlayBox]" })
class DndDragOverlayBox implements OnInit {
    readonly #anchor = inject<ElementRef<Node>>(ElementRef);
    /** The box's own attributes, React's on its `div`. */
    readonly #box = { "data-slot": "dnd-drag-overlay" };
    ngOnInit(): void {
        const box = this.#anchor.nativeElement.parentElement;
        for (const [name, value] of Object.entries(this.#box))
            box?.setAttribute(name, value);
    }
}

/** The package's overlay around a DragOverlay's template. */
@Component({
    selector: "fui-dnd-drag-overlay-frame",
    imports: [DragOverlayPrimitive, DndDragOverlayBox, NgTemplateOutlet],
    host: { class: "contents" },
    template: `<ng-template dndDragOverlay [scope]="overlay.scope()" [space]="overlay.space()" [document]="overlay.document()" [overlayClass]="overlay.classes()" let-operation><ng-container fuiDndDragOverlayBox /><ng-container [ngTemplateOutlet]="overlay.template" [ngTemplateOutletContext]="{ $implicit: operation, operation: operation }" /></ng-template>`,
})
class DndDragOverlayFrame {
    protected readonly overlay = inject(DndDragOverlay);
}

/**
 * What follows the pointer while a drag runs, portalled into the
 * document's body: a lifted card with the app's content, the consumer's
 * `<ng-template fuiDndDragOverlay let-operation>` (its class bound:
 * `[class]="'…'"`). Rendered only during a drag; give the sources
 * `[translate]="false"` so they stay in place meanwhile.
 */
@Directive({ selector: "[fuiDndDragOverlay]" })
export class DndDragOverlay extends TemplatePart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    /** Only the drags of this scope. */
    readonly scope = input<string | undefined>(undefined);
    /** An explicit space from `createDragSpace`. */
    readonly space = input<DragSpace | undefined>(undefined);
    /** This document's drags (default: the app's). */
    readonly document = input<Document | undefined>(undefined);
    readonly classes = computed(() => cn(drag.overlay(), this.userClass()));
    protected readonly frame = DndDragOverlayFrame;

    static ngTemplateContextGuard(
        _directive: DndDragOverlay,
        _context: unknown,
    ): _context is DragOverlayContext {
        return true;
    }
}

/** A list to sort, when the page has none of its own: a column. */
@Directive({
    selector: "[fuiDndList]",
    host: { "data-slot": "dnd-list", "[class]": "classes()" },
})
export class DndList extends DndPart {
    protected own() {
        return drag.list();
    }
}

/** A row to drag, when the page has none of its own: a card. */
@Directive({
    selector: "[fuiDndItem]",
    host: { "data-slot": "dnd-item", "[class]": "classes()" },
})
export class DndItem extends DndPart {
    protected own() {
        return drag.item();
    }
}
