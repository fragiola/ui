import { Component, computed, Directive, input, output } from "@angular/core";
import { Button } from "@fragiola/primitives-angular/button";
import {
    type AnyTypes,
    type CommandError,
    type ItemOf,
    injectTree,
    injectTreeItem,
    TreeGroupDirective as TreeGroupPrimitive,
    TreeItemContentDirective as TreeItemContentPrimitive,
    TreeItemDirective as TreeItemPrimitive,
    type TreeItemsContext,
    TreeItemsDirective as TreeItemsPrimitive,
    TreeLiveRegionDirective as TreeLiveRegionPrimitive,
    TreeRootDirective as TreeRootPrimitive,
    TreeToggleDirective as TreeTogglePrimitive,
    type TreeTypes,
    type TypedBy,
} from "@fragiola/tree-angular";
import type { AsyncChildrenFeature } from "@fragiola/tree-angular/async-children";
import type { CheckboxesFeature } from "@fragiola/tree-angular/checkboxes";
import { TreeDropIndicatorDirective as TreeDropIndicatorPrimitive } from "@fragiola/tree-angular/drag-and-drop";
import { TreeItemRenameDirective as TreeRenamePrimitive } from "@fragiola/tree-angular/rename";
import {
    type TreeVirtualItemsContext,
    TreeVirtualItemsDirective as TreeVirtualItemsPrimitive,
} from "@fragiola/tree-angular/virtualization";
import {
    LucideChevronRight,
    LucideCircleAlert,
    LucideLoaderCircle,
} from "@lucide/angular";
import { clickable } from "#/atoms/clickable";
import { Input } from "#/atoms/fields";
import { iconSize } from "#/atoms/icon";
import { tree } from "#/families/tree";
import { cn } from "#/lib/cn";
import { CHECKBOX } from "#/ui/checkbox";
import { FIELD } from "#/ui/field";

// The tree's parts, styled, in Angular (React's: ui/tree/parts.tsx).
// Expansion, selection, focus, the APG keyboard and type-ahead, drag and
// drop, checks, rename, async loading and virtualization come from
// @fragiola/tree-angular; appearance comes from the `tree` family. Each part
// that wraps a directive of the package is a directive (or a component where
// it renders markup) on the consumer's own element, composing the package's
// directive through `hostDirectives` and adding only its member's classes
// and its `data-slot`:
//
//   <div fuiTreeRoot [model]="model" aria-label="Files">   or [defaultTree] and [features]
//     <ng-template fuiTreeItems let-item>          the root items (no element)
//       <div [fuiTreeItem]="item" [attr.aria-label]="item.label">
//         <div fuiTreeItemContent>                   the row: a press selects, a drag starts
//           <span fuiTreeToggle></span>              a chevron unless given content
//           <span fuiTreeLabel>{{ item.label }}</span>
//         </div>
//         <div fuiTreeGroup></div>                   the children, with the same template
//       </div>
//     </ng-template>
//     <div fuiTreeDropIndicator></div>
//     <div fuiTreeLiveRegion></div>
//   </div>
//
// `fuiTreeItems` and `fuiTreeVirtualItems` render no element of their own:
// they are the package's templates, typed the same way (`[fuiTreeItems]=
// "model"` types `item` by its registry). A group with no template of its
// own renders its children with the enclosing one: the recursion is one
// template.
//
// What the package leaves to the app is a part here too, built on the
// registry: the Label, the Checkbox (on Checkbox), Rename (on Field +
// Input), the Loading and LoadError rows with their Retry (on Clickable's
// surface), and Empty. The package writes no text: these parts' English
// defaults ("Loading…", "Could not load.", "Retry", "No items") are content,
// replaced by the consumer's.
//
// React's function `className` has no Angular form in the package: style
// state with its `data-*` attributes, or read `#node="treeItem"`. The model
// API (createTreeModel, the features, commands, types, injection functions)
// is imported from the package, never re-exported.

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** A part's own classes, merged with the consumer's `class`. */
@Directive()
abstract class TreePart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected abstract readonly own: ClassValue;
    protected readonly classes = computed(() => cn(this.own, this.userClass()));
}

/**
 * The tree (`role="tree"`): `fuiTreeRoot [model]="model"` (React's `model`,
 * the package's `treeRoot`), or `[defaultTree]="json" [features]="features"`.
 * Name it: `aria-label` or `aria-labelledby`. The package's root inputs and
 * outputs are forwarded (`[(expandedItemIds)]`, `[(selectedItemIds)]`,
 * `[(checkedItemIds)]`, `loadChildren`, `announce`, `keyMap`,
 * `expandOnClick`).
 */
@Directive({
    selector: "[fuiTreeRoot]",
    hostDirectives: [
        {
            directive: TreeRootPrimitive,
            inputs: [
                "treeRoot: model",
                "defaultTree",
                "features",
                "expandedItemIds",
                "selectedItemIds",
                "checkedItemIds",
                "loadChildren",
                "announce",
                "keyMap",
                "expandOnClick",
            ],
            outputs: [
                "expandedItemIdsChange",
                "selectedItemIdsChange",
                "checkedItemIdsChange",
            ],
        },
    ],
    host: { "data-slot": "tree", "[class]": "classes()" },
})
export class TreeRoot extends TreePart {
    protected readonly own = tree.root();
}

/** The root items or, inside a group, its children: `<ng-template fuiTreeItems let-item>`. No element. */
@Directive({
    selector: "[fuiTreeItems]",
    hostDirectives: [TreeItemsPrimitive],
})
export class TreeItems<T extends TreeTypes = AnyTypes> {
    /** the model or the document, to type the template's items by its registry (optional) */
    readonly fuiTreeItems = input<TypedBy<T>>();

    static ngTemplateContextGuard<T extends TreeTypes>(
        _directive: TreeItems<T>,
        _context: unknown,
    ): _context is TreeItemsContext<T> {
        return true;
    }
}

/**
 * With virtualization, the rows in view, flat: `<ng-template
 * fuiTreeVirtualItems let-item>` directly in the root, items with no group.
 * No element.
 */
@Directive({
    selector: "[fuiTreeVirtualItems]",
    hostDirectives: [TreeVirtualItemsPrimitive],
})
export class TreeVirtualItems<T extends TreeTypes = AnyTypes> {
    /** the model or the document, to type the template's items by its registry (optional) */
    readonly fuiTreeVirtualItems = input<TypedBy<T>>();

    static ngTemplateContextGuard<T extends TreeTypes>(
        _directive: TreeVirtualItems<T>,
        _context: unknown,
    ): _context is TreeVirtualItemsContext<T> {
        return true;
    }
}

/** An item (`role="treeitem"`): `[fuiTreeItem]="item"`. Name it by its label (`[attr.aria-label]`). */
@Directive({
    selector: "[fuiTreeItem]",
    hostDirectives: [
        { directive: TreeItemPrimitive, inputs: ["treeItem: fuiTreeItem"] },
    ],
    host: { "data-slot": "tree-item", "[class]": "classes()" },
})
export class TreeItem extends TreePart {
    protected readonly own = tree.item();
}

/** An item's row: what a press selects and a drag starts from. */
@Directive({
    selector: "[fuiTreeItemContent]",
    hostDirectives: [TreeItemContentPrimitive],
    host: { "data-slot": "tree-item-content", "[class]": "classes()" },
})
export class TreeItemContent extends TreePart {
    protected readonly own = tree.row();
}

/** An item's children (`role="group"`), with its own `fuiTreeItems` template or the enclosing one. */
@Directive({
    selector: "[fuiTreeGroup]",
    hostDirectives: [
        { directive: TreeGroupPrimitive, inputs: ["keepMounted"] },
    ],
    host: { "data-slot": "tree-group", "[class]": "classes()" },
})
export class TreeGroup extends TreePart {
    protected readonly own = tree.group();
}

/**
 * The expand / collapse affordance: a chevron unless given content. Hidden
 * from assistive technology by the package (the item says `aria-expanded`).
 */
@Component({
    selector: "[fuiTreeToggle]",
    imports: [LucideChevronRight],
    hostDirectives: [TreeTogglePrimitive],
    host: { "data-slot": "tree-toggle", "[class]": "classes()" },
    template: `<ng-content><svg lucideChevronRight [class]="icon"></svg></ng-content>`,
})
export class TreeToggle extends TreePart {
    protected readonly own = tree.toggle();
    protected readonly icon = iconSize.buttonSm;
}

/** The live region: visually hidden. It says what the root's `announce` returns; without one, nothing. */
@Directive({
    selector: "[fuiTreeLiveRegion]",
    hostDirectives: [TreeLiveRegionPrimitive],
    host: { "data-slot": "tree-live-region", "[class]": "classes()" },
})
export class TreeLiveRegion extends TreePart {
    protected readonly own = tree.liveRegion();
}

/** Where a drag would drop: inside the root, after the items. Shown only while there is a target. */
@Directive({
    selector: "[fuiTreeDropIndicator]",
    hostDirectives: [TreeDropIndicatorPrimitive],
    host: { "data-slot": "tree-drop-indicator", "[class]": "classes()" },
})
export class TreeDropIndicator extends TreePart {
    protected readonly own = tree.dropIndicator();
}

/** An item's label, in its row (`<span fuiTreeLabel>`). Hidden while the item renames. */
@Directive({
    selector: "[fuiTreeLabel]",
    host: { "data-slot": "tree-label", "[class]": "classes()" },
})
export class TreeLabel extends TreePart {
    protected readonly own = tree.label();
}

/**
 * An item's check (the checkboxes() feature): the registry's Checkbox,
 * controlled by the item's check state, toggling it on a press. As the
 * package's checkboxes guide asks, it is hidden from assistive technology
 * (the item says `aria-checked`, Space toggles it), never takes focus (a
 * span: a press focuses the item, so the arrows keep working) and never
 * starts a drag or a selection (`data-tree-no-drag`). The item's check is
 * toggled first; a consumer's `(checkedChange)` runs after. A `contents`
 * host around the box, which is React's element.
 */
@Component({
    selector: "[fuiTreeCheckbox]",
    imports: [CHECKBOX],
    host: { class: "contents" },
    template: `<span fuiCheckboxRoot data-slot="tree-checkbox" data-tree-no-drag="" aria-hidden="true" [checked]="state().checked" [indeterminate]="state().indeterminate" [disabled]="state().disabled" (checkedChange)="toggle($event)" [class]="userClass()"><span fuiCheckboxIndicator></span></span>`,
})
export class TreeCheckbox<T extends TreeTypes = AnyTypes> {
    /** The item whose check it shows and toggles. */
    readonly item = input.required<ItemOf<T>>();
    readonly userClass = input<ClassValue>("", { alias: "class" });
    /** After the item's check is toggled. */
    readonly checkedChange = output<boolean>();
    readonly #root = injectTree<T, readonly [CheckboxesFeature]>();
    protected readonly state = injectTreeItem<T>().state;

    protected toggle(checked: boolean): void {
        this.#root.model().run("item.toggle-check", { itemId: this.item().id });
        this.checkedChange.emit(checked);
    }
}

/**
 * An item's rename field (the rename() feature; F2 starts it), rendered only
 * while the item renames: the registry's Input in a Field frame (rule 3: the
 * frame is Field.Row, the control carries no body), on the package's
 * `treeItemRename`. It opens with the label, focused and selected; Enter
 * commits, Escape cancels. A refused name marks the field invalid
 * (`data-invalid` on Field.Root turns it danger) and emits `(renameError)`.
 * Named "Rename <label>" unless given an `aria-label`; its `class` goes to
 * the input.
 */
@Component({
    selector: "[fuiTreeRename]",
    imports: [FIELD, Input, TreeRenamePrimitive],
    host: { class: "contents" },
    template: `@if (state().renaming) {<div fuiFieldRoot data-slot="tree-rename" [invalid]="rename.state().invalid" [class]="root"><div fuiFieldRow [class]="frame"><input fuiInput treeItemRename #rename="treeItemRename" [attr.aria-label]="name()" [class]="inputClasses()" (renameError)="renameError.emit($event)" /></div></div>}`,
})
export class TreeRename<T extends TreeTypes = AnyTypes> {
    /** The item it renames. */
    readonly item = input.required<ItemOf<T>>();
    readonly ariaLabel = input<string>(undefined, { alias: "aria-label" });
    readonly userClass = input<ClassValue>("", { alias: "class" });
    /** A commit was refused (an empty label, a middleware's veto). */
    readonly renameError = output<CommandError>();
    protected readonly state = injectTreeItem<T>().state;
    protected readonly root = tree.rename();
    protected readonly frame = tree.renameFrame();
    protected readonly name = computed(
        () => this.ariaLabel() ?? `Rename ${this.item().label}`,
    );
    protected readonly inputClasses = computed(() =>
        cn(tree.renameInput(), this.userClass()),
    );
}

/**
 * The row shown while an item's children load (the asyncChildren()
 * feature), one level below it. Put it in the item, after its row.
 */
@Component({
    selector: "[fuiTreeLoading]",
    imports: [LucideLoaderCircle],
    host: {
        "data-slot": "tree-loading",
        "aria-hidden": "true",
        "[class]": "classes()",
    },
    template: `<span [class]="mark"><svg lucideLoaderCircle [class]="icon"></svg></span><ng-content>Loading…</ng-content>`,
})
export class TreeLoading extends TreePart {
    protected readonly own = tree.loading();
    protected readonly mark = tree.statusMark();
    protected readonly icon = iconSize.buttonSm;
}

/**
 * The row shown after an item's children failed to load, one level below
 * it. Put it in the item, after its row; a Retry inside it loads again.
 * The failure is announced through the root's `announce` (`load-error`).
 */
@Component({
    selector: "[fuiTreeLoadError]",
    imports: [LucideCircleAlert],
    host: { "data-slot": "tree-load-error", "[class]": "classes()" },
    template: `<span [class]="mark"><svg lucideCircleAlert [class]="icon"></svg></span><ng-content>Could not load.</ng-content>`,
})
export class TreeLoadError extends TreePart {
    protected readonly own = tree.loadError();
    protected readonly mark = tree.statusMark();
    protected readonly icon = iconSize.buttonSm;
}

/**
 * Loads an item's children again (`engine.run("load-children")`), on the
 * consumer's `<button>`: Fragiola Primitives' Button with Clickable's ghost,
 * small surface (Clickable.Button's). "Retry" unless given content; named
 * "Retry loading <label>" unless given an `aria-label`.
 */
@Component({
    selector: "[fuiTreeRetry]",
    hostDirectives: [
        {
            directive: Button,
            inputs: ["disabled", "focusableWhenDisabled", "type"],
        },
    ],
    host: {
        "data-slot": "tree-retry",
        "[attr.aria-label]": "name()",
        "[class]": "classes()",
        "(click)": "retry()",
    },
    template: `<ng-content>Retry</ng-content>`,
})
export class TreeRetry<T extends TreeTypes = AnyTypes> {
    /** The item whose children it loads again. */
    readonly item = input.required<ItemOf<T>>();
    readonly ariaLabel = input<string>(undefined, { alias: "aria-label" });
    readonly userClass = input<ClassValue>("", { alias: "class" });
    readonly #root = injectTree<T, readonly [AsyncChildrenFeature]>();
    protected readonly name = computed(
        () => this.ariaLabel() ?? `Retry loading ${this.item().label}`,
    );
    protected readonly classes = computed(() =>
        cn(
            clickable({ variant: "ghost", size: "sm" }),
            tree.retry(),
            this.userClass(),
        ),
    );

    protected retry(): void {
        this.#root.engine.run("load-children", { itemId: this.item().id });
    }
}

/** What an empty tree shows, inside the root: "No items" unless given content. Hidden while the tree has items. */
@Component({
    selector: "[fuiTreeEmpty]",
    host: { "data-slot": "tree-empty", "[class]": "classes()" },
    template: `<ng-content>No items</ng-content>`,
})
export class TreeEmpty extends TreePart {
    protected readonly own = tree.empty();
}
