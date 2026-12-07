import { NgTemplateOutlet } from "@angular/common";
import { Component, computed, input, TemplateRef } from "@angular/core";
import {
    type AnyTypes,
    type ItemOf,
    injectTree,
    type TreeTypes,
} from "@fragiola/tree-angular";
import {
    TreeCheckbox,
    TreeDropIndicator,
    TreeEmpty,
    TreeGroup,
    TreeItem,
    TreeItemContent,
    TreeItems,
    TreeLabel,
    TreeLiveRegion,
    TreeLoadError,
    TreeLoading,
    TreeRename,
    TreeRetry,
    TreeRoot,
    TreeToggle,
    TreeVirtualItems,
} from "../parts";

// Tree.Template.Simple, in Angular (React's: ui/tree/templates/simple.tsx,
// which holds the three rules and the ceiling of seven props) — a whole tree
// in one element, from a model (or a document and its features) and,
// optionally, how an item looks:
//
//   readonly features = [selection({ mode: "multiple" }), dragAndDrop()] as const;
//   <div fuiTreeTemplateSimple [defaultTree]="json" [features]="features"
//        aria-label="Project files" [icon]="icon" class="max-w-sm"></div>
//   <ng-template #icon let-item><svg lucideFile aria-hidden="true"></svg></ng-template>
//
// A component on the consumer's element, which is the Root: the Root's
// inputs and outputs (model, defaultTree, features, the `[(…ItemIds)]`
// lists, loadChildren, announce, keyMap, expandOnClick) are behaviour, its
// own through the Root, and its one `class` is the
// Root's (its size and scroll — a virtualized tree needs both — and the
// palette channel). Its own inputs are three: `label` and `icon`, templates
// given the item (`let-item`, React's functions of the item), and `empty`
// (text, or a template: "No items" unless given).
//
// Every item, its toggle and its group, recursively, and the live region.
// The rest follows the features the model has installed — read from the
// model (`model().get("features")`), never from an appearance input:
//   drag-and-drop / foreign-drop  the drop indicator
//   checkboxes                    a check box in each row
//   rename                        the rename field (F2)
//   async-children                the loading and load-error rows, with Retry
//                                 (not in a virtualized tree: its rows'
//                                 sizes are the window's)
//   virtualization                the rows in view, flat (no groups)
// Selection, type-ahead and the keyboard need no part: they are the
// package's. It is assembled from the TREE parts and nothing else: a tree
// that outgrows it copies this file and edits the parts.
//
// The recursion is the package's: a group with no template of its own
// renders its children with the enclosing `fuiTreeItems` template, declared
// here, inside the Root (so its views find the root, the group and the
// item). The row's markup is written once (`row`), in the items template
// and, flat, in the virtual items one.
//
// Names: each item is named by its label (`aria-label`), so a parent's name
// is not its children's text; the tree's name is the consumer's
// (`aria-label` or `aria-labelledby`). The rows' words are the parts'
// English defaults.

/** An item's row and, unless flat, its status rows and its group. */
function row(flat: boolean): string {
    return `<div [fuiTreeItem]="item" [attr.aria-label]="item.label"><div fuiTreeItemContent><span fuiTreeToggle></span>@if (show().checkboxes) {<span fuiTreeCheckbox [item]="item"></span>}@if (icon(); as icon) {<ng-container *ngTemplateOutlet="icon; context: { $implicit: item }" />}<span fuiTreeLabel><ng-container *ngTemplateOutlet="label() ?? null; context: { $implicit: item }" />{{ label() ? '' : item.label }}</span>@if (show().rename) {<span fuiTreeRename [item]="item"></span>}</div>${
        flat
            ? ""
            : `@if (show().async) {<div fuiTreeLoading></div><div fuiTreeLoadError>Could not load.<button fuiTreeRetry [item]="item"></button></div>}<div fuiTreeGroup></div>`
    }</div>`;
}

/** A piece of the template's content: text, or a template to render. */
type Content = string | TemplateRef<unknown>;

@Component({
    selector: "[fuiTreeTemplateSimple]",
    imports: [
        NgTemplateOutlet,
        TreeItems,
        TreeVirtualItems,
        TreeItem,
        TreeItemContent,
        TreeGroup,
        TreeToggle,
        TreeLabel,
        TreeCheckbox,
        TreeRename,
        TreeLoading,
        TreeLoadError,
        TreeRetry,
        TreeEmpty,
        TreeDropIndicator,
        TreeLiveRegion,
    ],
    hostDirectives: [
        {
            directive: TreeRoot,
            inputs: ["class"],
        },
    ],
    template: `@if (show().flat) {<ng-template fuiTreeVirtualItems let-item>${row(true)}</ng-template>} @else {<ng-template fuiTreeItems let-item>${row(false)}</ng-template>}@if (show().dropIndicator) {<div fuiTreeDropIndicator></div>}@if (empty(); as content) {<div fuiTreeEmpty><ng-container *ngTemplateOutlet="templateOf(content)" />{{ textOf(content) }}</div>} @else {<div fuiTreeEmpty></div>}<div fuiTreeLiveRegion></div>`,
})
export class TreeTemplateSimple<T extends TreeTypes = AnyTypes> {
    /**
     * An item's label, in its row (`let-item`): its `label` unless given.
     * The item's accessible name stays its `label`: keep that text in it.
     */
    readonly label = input<TemplateRef<{ $implicit: ItemOf<T> }>>();
    /** An icon before the label (`let-item`; decorative: give it `aria-hidden`). */
    readonly icon = input<TemplateRef<{ $implicit: ItemOf<T> }>>();
    /** What an empty tree shows: "No items" unless given. */
    readonly empty = input<Content>();

    readonly #root = injectTree<T>();
    // Inside the root: the model is there, and so are its features.
    protected readonly show = computed(() => {
        const installed = new Set(
            this.#root
                .model()
                .get("features")
                .map(({ name }) => name),
        );
        return {
            checkboxes: installed.has("checkboxes"),
            rename: installed.has("rename"),
            async: installed.has("async-children"),
            flat: installed.has("virtualization"),
            dropIndicator:
                installed.has("drag-and-drop") || installed.has("foreign-drop"),
        };
    });

    protected templateOf(content: Content): TemplateRef<unknown> | null {
        return content instanceof TemplateRef ? content : null;
    }

    protected textOf(content: Content): string {
        return content instanceof TemplateRef ? "" : content;
    }
}
