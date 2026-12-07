import {
    booleanAttribute,
    Component,
    type ComponentRef,
    computed,
    DestroyRef,
    Directive,
    effect,
    inject,
    input,
    inputBinding,
    outputBinding,
    type Signal,
    untracked,
    ViewContainerRef,
} from "@angular/core";
import {
    type DataGridFeature,
    injectDataGrid,
    injectGridView,
    type RowKey,
} from "@fragiola/data-grid-angular";
import {
    injectSelectAll,
    type RowSelectionTypes,
} from "@fragiola/data-grid-angular/row-selection";
import { sheet } from "#/families/sheet";
import { cn } from "#/lib/cn";
import { CheckboxIndicator, CheckboxRoot } from "#/ui/checkbox";
import { installed } from "./installed";

// The row selection's check boxes (rowSelection()), in Angular (React's:
// ui/data-grid/features/row-selection.tsx): the registry's Checkbox, for a
// column's renderers (`templateContent(template, props)` from the package),
// rendered only with rowSelection() installed:
//
//   <ng-container fuiDataGridSelectCell [rowIndex]="rowIndex" />       in renderCell's template
//   <ng-container fuiDataGridSelectAllCell [rowKeys]="keys" />         in renderHeaderCell's
//
// Each is a directive on the consumer's `<ng-container>` that puts the box
// (a `<button>`, the registry's Checkbox.Root with its Indicator) in its
// place, so the box is the cell's own child, as React's is: the `sheet`
// cell centres a check box that is its child (`has-[>…]`). Its state is
// bound to the box as the box is created (`inputBinding`).
//
// Fragiola Primitives' Checkbox tells no event with its change (its details
// have none for a press), so SelectCell reads Shift from the press itself
// (the pointer or the key that toggles it): what React reads from the
// change's event.

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** The box: the registry's Checkbox.Root on a `<button>`, with its Indicator. */
@Component({
    selector: "button[fuiDataGridSelectBox]",
    imports: [CheckboxIndicator],
    hostDirectives: [{ directive: CheckboxRoot, inputs: ["class"] }],
    host: { "[attr.data-slot]": "slot()", "[attr.aria-label]": "label()" },
    template: `<span fuiCheckboxIndicator></span>`,
})
class SelectBox {
    readonly slot = input.required<string>();
    readonly label = input.required<string>();
}

/** What a box shows, as signals. */
type BoxState = {
    "data-slot": string;
    label: Signal<string>;
    checked: Signal<boolean>;
    indeterminate?: Signal<boolean> | undefined;
    disabled: Signal<boolean>;
    classes: Signal<string>;
    toggle: () => void;
};

/** Keeps a box beside the directive's `<ng-container>` while `shown()`. */
function placeBox(
    shown: Signal<boolean>,
    state: BoxState,
    press?: (event: PointerEvent | KeyboardEvent) => void,
): void {
    const container = inject(ViewContainerRef);
    let box: ComponentRef<SelectBox> | null = null;
    effect(() => {
        const show = shown();
        untracked(() => {
            if (show && !box) {
                box = container.createComponent(SelectBox, {
                    bindings: [
                        inputBinding("slot", () => state["data-slot"]),
                        inputBinding("label", state.label),
                        inputBinding("checked", state.checked),
                        inputBinding(
                            "indeterminate",
                            state.indeterminate ?? (() => false),
                        ),
                        inputBinding("disabled", state.disabled),
                        inputBinding("class", state.classes),
                        outputBinding("checkedChange", () => state.toggle()),
                    ],
                });
                if (press) {
                    const element: HTMLElement = box.location.nativeElement;
                    element.addEventListener("pointerdown", press);
                    element.addEventListener("keydown", press);
                }
            } else if (!show && box) {
                box.destroy();
                box = null;
            }
        });
    });
    inject(DestroyRef).onDestroy(() => box?.destroy());
}

/**
 * A row's check box: checked while its row is selected, disabled while it
 * cannot be (`isRowSelectable`). A click toggles the row; Shift+click
 * selects from the last row toggled to this one. In the grid it is a
 * control of its cell, no tab stop of its own: Enter reaches it and Space
 * checks it; Shift+Space selects the active row anywhere. Named "Select
 * row" unless given an `aria-label` (name the row: "Select Ada").
 */
@Directive({ selector: "[fuiDataGridSelectCell]" })
export class DataGridSelectCell {
    /** The row it selects: the `rowIndex` a column's `renderCell` gets. */
    readonly rowIndex = input.required<number>();
    readonly ariaLabel = input("Select row", { alias: "aria-label" });
    readonly disabled = input(undefined, { transform: booleanAttribute });
    readonly userClass = input<ClassValue>("", { alias: "class" });

    readonly #grid = injectDataGrid<
        unknown,
        readonly [DataGridFeature<RowSelectionTypes>]
    >();
    // the view moves with the selection: the box follows it
    readonly #view = injectGridView();
    /** Shift was held on the press that toggles it. */
    #extend = false;

    constructor() {
        placeBox(
            computed(() => installed(this.#grid.model, "rowSelection")),
            {
                "data-slot": "data-grid-select-cell",
                label: this.ariaLabel,
                checked: computed(() => {
                    this.#view();
                    return this.#grid.model.is("row-selected", {
                        rowIndex: this.rowIndex(),
                    });
                }),
                disabled: computed(() => {
                    this.#view();
                    return (
                        this.disabled() ??
                        !this.#grid.model.is("row-selectable", {
                            rowIndex: this.rowIndex(),
                        })
                    );
                }),
                classes: computed(() => cn(sheet.checkbox(), this.userClass())),
                toggle: () => this.#toggle(),
            },
            (event) => {
                this.#extend = event.shiftKey;
            },
        );
    }

    #toggle(): void {
        this.#grid.model.run("selected-rows.toggle", {
            rowIndex: this.rowIndex(),
            extend: this.#extend,
        });
        this.#extend = false;
    }
}

/**
 * "Select all": tri-state from the package's `injectSelectAll` — checked
 * while every row of `rowKeys` is selected, mixed (a dash, on the checked
 * box's fill) while some are. A click selects them all, or clears them when
 * all are. Disabled while it would do nothing (single mode with nothing
 * selected). Named "Select all rows" unless given an `aria-label`.
 * `rowKeys` are the rows it selects and clears: the rows shown, a page, or
 * every filtered row — leave out the rows that cannot be selected.
 */
@Directive({ selector: "[fuiDataGridSelectAllCell]" })
export class DataGridSelectAllCell {
    /** The rows it selects and clears. */
    readonly rowKeys = input.required<readonly RowKey[]>();
    readonly ariaLabel = input("Select all rows", { alias: "aria-label" });
    readonly disabled = input(undefined, { transform: booleanAttribute });
    readonly userClass = input<ClassValue>("", { alias: "class" });

    readonly #grid = injectDataGrid();
    readonly #all = injectSelectAll(() => this.rowKeys());

    constructor() {
        placeBox(
            computed(() => installed(this.#grid.model, "rowSelection")),
            {
                "data-slot": "data-grid-select-all-cell",
                label: this.ariaLabel,
                checked: computed(() => this.#all.status === "all"),
                indeterminate: computed(() => this.#all.status === "some"),
                disabled: computed(
                    () => this.disabled() ?? !this.#all.canToggle,
                ),
                classes: computed(() => cn(sheet.checkbox(), this.userClass())),
                toggle: () => this.#all.toggle(),
            },
        );
    }
}
