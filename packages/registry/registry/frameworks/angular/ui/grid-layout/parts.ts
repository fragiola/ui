import { NgTemplateOutlet } from "@angular/common";
import {
    Component,
    computed,
    contentChild,
    Directive,
    inject,
    input,
    TemplateRef,
} from "@angular/core";
import {
    type CellRows,
    type DragPreviewState,
    GridLayoutCells as GridLayoutCellsPrimitive,
    GridLayoutDragHandle as GridLayoutDragHandlePrimitive,
    GridLayoutDragPreview as GridLayoutDragPreviewPrimitive,
    GridLayoutDragSource as GridLayoutDragSourcePrimitive,
    GridLayoutItem as GridLayoutItemPrimitive,
    GridLayoutItems as GridLayoutItemsPrimitive,
    GridLayoutPlaceholder as GridLayoutPlaceholderPrimitive,
    type GridLayoutRef,
    GridLayoutResizeHandle as GridLayoutResizeHandlePrimitive,
    GridLayoutRoot as GridLayoutRootPrimitive,
    type PartContext,
    type ResizeSide,
} from "@fragiola/grid-layout-angular";
import { LucideGripVertical } from "@lucide/angular";
import { tile } from "#/families/tile";
import { cn } from "#/lib/cn";

// Grid Layout's parts, styled, in Angular (React's: ui/grid-layout/parts.tsx).
// Dragging, resizing, collision and compaction, breakpoints, the keyboard,
// drops from outside and RTL come from @fragiola/grid-layout-angular;
// appearance comes from the `tile` family. Each part is a directive on the
// consumer's own element composing the adapter's directive of the same
// name, its inputs and outputs forwarded, and only adds its member's
// classes. The adapter's parts that render only at times (Cells,
// ResizeHandle, Placeholder, DragPreview) are structural directives: each
// part here is a `contents` component that renders the element for them,
// with its classes. `Items` renders no element of its own: on the
// consumer's `<ng-template let-item>`, it is the package's, unchanged.
//
// Three pieces the package leaves to the app are parts here too: a card's
// Header, Title and Content. They are plain elements wearing their member,
// what Template.Simple puts in each item.
//
// The model API (createGridLayoutRef, injectGridLayout, the compactors, the
// constraints, the injection functions, the types) is not re-exported: it
// is imported from the package, the single source for it.

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** A part's own classes, merged with the consumer's `class`. */
@Directive({ host: { "[class]": "classes()" } })
abstract class GridLayoutPart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected abstract readonly own: ClassValue;
    protected readonly classes = computed(() => cn(this.own, this.userClass()));
}

/**
 * Root — the grid, a `group` (the package sets no role): name it with
 * `aria-label`. A refused drop turns it danger, from its state: a palette
 * takes no Tailwind variant (families/tile.ts). The danger member comes
 * last, so a palette class the consumer gives (the palette channel) does
 * not swallow it. Its size across is its container's; its height follows
 * the layout. `[(layout)]`, `(dropped)` and the rest are the adapter's.
 */
@Directive({
    selector: "[fuiGridLayoutRoot]",
    hostDirectives: [
        {
            directive: GridLayoutRootPrimitive,
            inputs: [
                "layout",
                "defaultLayout",
                "layouts",
                "defaultLayouts",
                "breakpoints",
                "breakpoint",
                "defaultBreakpoint",
                "cols",
                "maxRows",
                "compactor",
                "preventCollision",
                "allowOverlap",
                "constraints",
                "constraintRegistry",
                "rowHeight",
                "gap",
                "padding",
                "autoSize",
                "width",
                "draggable",
                "resizable",
                "bounded",
                "threshold",
                "touchDelay",
                "touchTolerance",
                "autoScroll",
                "dir",
                "scale",
                "gridLayoutRef",
                "externalDrag",
                "createId",
            ],
            outputs: [
                "layoutChange",
                "layoutsChange",
                "breakpointChange",
                "dragStart",
                "dragMove",
                "dragStop",
                "resizeStart",
                "resizeMove",
                "resizeStop",
                "dropped",
            ],
        },
    ],
    host: {
        "data-slot": "grid-layout",
        role: "group",
        "[class]": "rootClasses()",
    },
})
export class GridLayoutRoot {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    readonly #root = inject(GridLayoutRootPrimitive);
    protected readonly rootClasses = computed(() =>
        cn(
            tile.root(),
            this.userClass(),
            this.#root.state().dropRefused && tile.refused(),
        ),
    );
}

/**
 * Cells — the grid's background: one element per cell, placed by the
 * engine, before the items so it is drawn under them (`<div
 * fuiGridLayoutCells>`). `class` applies to each cell; `rows` as the
 * adapter's (default `auto`).
 */
@Component({
    selector: "[fuiGridLayoutCells]",
    imports: [GridLayoutCellsPrimitive],
    host: { class: "contents" },
    template: `<div *gridLayoutCells="let cell; rows: rows()" data-slot="grid-layout-cells" [class]="classes()"></div>`,
})
export class GridLayoutCells {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    readonly rows = input<CellRows | undefined>(undefined);
    protected readonly classes = computed(() =>
        cn(tile.cells(), this.userClass()),
    );
}

/**
 * Items — the committed layout's items, on the consumer's template:
 * `<ng-template fuiGridLayoutItems let-item>` (typed by the package's context
 * guard). No element, no style.
 */
@Directive({
    selector: "[fuiGridLayoutItems]",
    hostDirectives: [GridLayoutItemsPrimitive],
})
export class GridLayoutItems {}

/**
 * Item — an item, as a card: `<div [fuiGridLayoutItem]="item.id">`, a
 * `group`, so its name is read. Name it (`aria-label`): the primitives set
 * no text.
 */
@Directive({
    selector: "[fuiGridLayoutItem]",
    hostDirectives: [
        {
            directive: GridLayoutItemPrimitive,
            inputs: ["gridLayoutItem: fuiGridLayoutItem"],
        },
    ],
    host: { "data-slot": "grid-layout-item", role: "group" },
})
export class GridLayoutItem extends GridLayoutPart {
    protected readonly own = tile.item();
}

/**
 * DragHandle — where its item drags from, and the item's tab stop: a
 * button described as a drag handle (Space or Enter grabs its item), with a
 * grip icon unless given content. "Move" unless the consumer names it — say
 * what it moves (`aria-label="Move Revenue"`). Outside its item,
 * `[fuiGridLayoutDragHandle]="itemId"`.
 */
@Component({
    selector: "[fuiGridLayoutDragHandle]",
    imports: [LucideGripVertical],
    hostDirectives: [
        {
            directive: GridLayoutDragHandlePrimitive,
            inputs: ["gridLayoutDragHandle: fuiGridLayoutDragHandle"],
        },
    ],
    host: {
        "data-slot": "grid-layout-drag-handle",
        role: "button",
        "aria-roledescription": "drag handle",
        "[attr.aria-label]": "ariaLabel()",
    },
    template: `<ng-content><svg lucideGripVertical aria-hidden="true"></svg></ng-content>`,
})
export class GridLayoutDragHandle extends GridLayoutPart {
    readonly ariaLabel = input("Move", { alias: "aria-label" });
    protected readonly own = tile.dragHandle();
}

/**
 * ResizeHandle — a side or corner its item is resized from (`side`: `top`,
 * `bottom`, `start`, `end` or a corner), rendered while its item can be
 * resized. Pointer only — the keyboard resizes a grabbed item with Shift +
 * arrows — so it takes no focus and needs no name. It draws the handle's
 * mark (`tile.resizeMark`) unless the consumer gives content of its own.
 */
@Component({
    selector: "[fuiGridLayoutResizeHandle]",
    imports: [GridLayoutResizeHandlePrimitive],
    host: { class: "contents" },
    template: `
        <div *gridLayoutResizeHandle="side(); itemId: itemId()" data-slot="grid-layout-resize-handle" [class]="classes()">
            <ng-content><span data-slot="grid-layout-resize-mark" aria-hidden="true" [class]="mark"></span></ng-content>
        </div>
    `,
})
export class GridLayoutResizeHandle {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    readonly side = input.required<ResizeSide>();
    readonly itemId = input<string | undefined>(undefined);
    protected readonly mark = tile.resizeMark();
    protected readonly classes = computed(() =>
        cn(tile.resizeHandle(), this.userClass()),
    );
}

/**
 * Placeholder — where the held item would land, inside the root after the
 * items: rendered only during a gesture.
 */
@Component({
    selector: "[fuiGridLayoutPlaceholder]",
    imports: [GridLayoutPlaceholderPrimitive],
    host: { class: "contents" },
    template: `<div *gridLayoutPlaceholder data-slot="grid-layout-placeholder" [class]="classes()"></div>`,
})
export class GridLayoutPlaceholder {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn(tile.placeholder(), this.userClass()),
    );
}

/**
 * DragSource — anything on the page that brings a new item in, its
 * `[fuiGridLayoutDragSource]` the item it brings (its size, its limits).
 * Outside the root it takes the grid's `[gridLayoutRef]`. Name it
 * (`aria-label`) when its text does not.
 */
@Directive({
    selector: "[fuiGridLayoutDragSource]",
    hostDirectives: [
        {
            directive: GridLayoutDragSourcePrimitive,
            inputs: [
                "gridLayoutDragSource: fuiGridLayoutDragSource",
                "itemId",
                "data",
                "dragOffset",
                "disabled",
                "gridLayoutRef",
            ],
            outputs: ["dropped"],
        },
    ],
    host: { "data-slot": "grid-layout-drag-source" },
})
export class GridLayoutDragSource extends GridLayoutPart {
    protected readonly own = tile.dragSource();
}

/**
 * DragPreview — what follows the pointer while it brings a new item:
 * rendered only then. What it shows is the consumer's `<ng-template
 * let-state>` (React's children function), else its content. Outside the
 * root it takes the grid's `[gridLayoutRef]`. A refused drop turns it
 * danger, from its state, last (see Root).
 */
@Component({
    selector: "[fuiGridLayoutDragPreview]",
    imports: [GridLayoutDragPreviewPrimitive, NgTemplateOutlet],
    host: { class: "contents" },
    template: `
        <div *gridLayoutDragPreview="gridLayoutRef(); let state" data-slot="grid-layout-drag-preview" [class]="classes(state)">
            @if (content(); as content) {
                <ng-container [ngTemplateOutlet]="content" [ngTemplateOutletContext]="{ $implicit: state, state }" />
            } @else {
                <ng-content />
            }
        </div>
    `,
})
export class GridLayoutDragPreview {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    readonly gridLayoutRef = input<GridLayoutRef | undefined>(undefined);
    protected readonly content =
        contentChild<TemplateRef<PartContext<DragPreviewState>>>(TemplateRef);
    protected classes(state: DragPreviewState): string {
        return cn(
            tile.dragPreview(),
            this.userClass(),
            state.refused && tile.refused(),
        );
    }
}

/** Header — a card's top row: its drag handle, its title and its actions. */
@Directive({
    selector: "[fuiGridLayoutHeader]",
    host: { "data-slot": "grid-layout-header" },
})
export class GridLayoutHeader extends GridLayoutPart {
    protected readonly own = tile.header();
}

/** Title — a card's name, as text. */
@Directive({
    selector: "[fuiGridLayoutTitle]",
    host: { "data-slot": "grid-layout-title" },
})
export class GridLayoutTitle extends GridLayoutPart {
    protected readonly own = tile.title();
}

/** Content — a card's content: the rest of the card. */
@Directive({
    selector: "[fuiGridLayoutContent]",
    host: { "data-slot": "grid-layout-content" },
})
export class GridLayoutContent extends GridLayoutPart {
    protected readonly own = tile.content();
}
