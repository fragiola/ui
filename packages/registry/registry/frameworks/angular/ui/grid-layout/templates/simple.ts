import { NgTemplateOutlet } from "@angular/common";
import { Component, contentChild, input, TemplateRef } from "@angular/core";
import {
    type DragPreviewState,
    type ItemsContext,
    type LayoutItem,
    RESIZE_SIDES,
    type ResizeSide,
} from "@fragiola/grid-layout-angular";
import {
    GridLayoutCells,
    GridLayoutContent,
    GridLayoutDragHandle,
    GridLayoutDragPreview,
    GridLayoutHeader,
    GridLayoutItem,
    GridLayoutItems,
    GridLayoutPlaceholder,
    GridLayoutResizeHandle,
    GridLayoutRoot,
    GridLayoutTitle,
} from "../parts";

// GridLayout.Template.Simple, in Angular (React's: templates/simple.tsx) — a
// draggable, resizable dashboard in one element, so a page does not
// assemble the grid's parts every time:
//
//   <div fuiGridLayoutTemplateSimple [defaultLayout]="layout" [rowHeight]="64" [itemTitle]="title">
//       <ng-template let-item><app-widget [id]="item.id" /></ng-template>
//   </div>
//
// The grid's background, then each item of the layout as a card — a header
// with its drag handle and its title, the content the consumer's
// `<ng-template let-item>` gives (React's children function), a resize
// handle on each side and corner — then the placeholder and the preview of
// an item brought in from outside. It is assembled from the GridLayout
// parts and nothing else: a dashboard that outgrows it (actions in a
// header, a card without a handle, a widget sidebar) copies this file and
// edits the parts. Other templates are examples to copy, never registry
// code.
//
// The template rules (the same as React's): no style of its own, no
// appearance inputs, one `class` going to the main piece (the Root, the
// host): the palette channel. Inputs: the template (an item's content),
// itemTitle (an item's name), resizeHandles (which sides resize) and
// `class`. Root's own inputs and outputs — [(layout)], defaultLayout,
// layouts, breakpoints, cols, rowHeight, gap, compactor, preventCollision,
// constraints, draggable, resizable, gridLayoutRef, (dropped)… — are
// behaviour, forwarded to it.
//
// Names: each item is named by its title (its id without `itemTitle`), its
// handle "Move <title>"; a static item has no handle. An item brought in
// from a drag source shows the source's `data` in the preview when it is a
// string, its new id otherwise.
@Component({
    selector: "[fuiGridLayoutTemplateSimple]",
    imports: [
        NgTemplateOutlet,
        GridLayoutCells,
        GridLayoutContent,
        GridLayoutDragHandle,
        GridLayoutDragPreview,
        GridLayoutHeader,
        GridLayoutItem,
        GridLayoutItems,
        GridLayoutPlaceholder,
        GridLayoutResizeHandle,
        GridLayoutTitle,
    ],
    template: `
        <div fuiGridLayoutCells></div>
        <ng-template fuiGridLayoutItems let-item>
            @let name = nameOf(item);
            <div [fuiGridLayoutItem]="item.id" [attr.aria-label]="name">
                <div fuiGridLayoutHeader>
                    @if (!item.static) {
                        <div fuiGridLayoutDragHandle [aria-label]="'Move ' + name"></div>
                    }
                    <span fuiGridLayoutTitle>{{ name }}</span>
                </div>
                <div fuiGridLayoutContent>
                    <ng-container [ngTemplateOutlet]="content()" [ngTemplateOutletContext]="{ $implicit: item, item }" />
                </div>
                @for (side of resizeHandles(); track side) {
                    <div fuiGridLayoutResizeHandle [side]="side"></div>
                }
            </div>
        </ng-template>
        <div fuiGridLayoutPlaceholder></div>
        <div fuiGridLayoutDragPreview>
            <ng-template let-state>{{ previewOf(state) }}</ng-template>
        </div>
    `,
})
export class GridLayoutTemplateSimple extends GridLayoutRoot {
    /** An item's name: its header's text and its accessible name (default: its id). */
    readonly itemTitle = input<(item: LayoutItem) => string>();
    /** The sides and corners an item is resized from (default: all eight). */
    readonly resizeHandles = input<readonly ResizeSide[]>(RESIZE_SIDES);
    /** What an item shows, under its header: `<ng-template let-item>`. */
    protected readonly content =
        contentChild.required<TemplateRef<ItemsContext>>(TemplateRef);

    protected nameOf(item: LayoutItem): string {
        return this.itemTitle()?.(item) ?? item.id;
    }

    protected previewOf(state: DragPreviewState): string | undefined {
        return typeof state.data === "string" ? state.data : state.itemId;
    }
}
