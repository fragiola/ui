import { NgTemplateOutlet } from "@angular/common";
import {
    afterNextRender,
    booleanAttribute,
    Component,
    computed,
    contentChild,
    Directive,
    type ElementRef,
    Injector,
    inject,
    input,
    type OnInit,
    output,
    type Signal,
    signal,
    TemplateRef,
    viewChild,
} from "@angular/core";
import {
    type AnyTypes,
    type BorderNode,
    DockableBorderContent as DockableBorderContentPrimitive,
    DockableBorder as DockableBorderPrimitive,
    DockableBorderSplitter as DockableBorderSplitterPrimitive,
    DockableBordersBar as DockableBordersBarPrimitive,
    DockableBordersContent as DockableBordersContentPrimitive,
    DockableBorders as DockableBordersPrimitive,
    DockableDragGroup as DockableDragGroupPrimitive,
    DockableDragSource as DockableDragSourcePrimitive,
    DockableDropIndicator as DockableDropIndicatorPrimitive,
    DockableDropZone as DockableDropZonePrimitive,
    DockableEdgeIndicator as DockableEdgeIndicatorPrimitive,
    DockablePanel as DockablePanelPrimitive,
    DockablePanels as DockablePanelsPrimitive,
    DockablePopoutLayout as DockablePopoutLayoutPrimitive,
    DockablePopoutTrigger as DockablePopoutTriggerPrimitive,
    DockableRoot as DockableRootPrimitive,
    DockableRowChild as DockableRowChildPrimitive,
    DockableRow as DockableRowPrimitive,
    DockableRowSplitter as DockableRowSplitterPrimitive,
    DockableSplitter as DockableSplitterPrimitive,
    DockableTabListItem as DockableTabListItemPrimitive,
    DockableTabList as DockableTabListPrimitive,
    DockableTabOverflowTrigger as DockableTabOverflowTriggerPrimitive,
    DockableTab as DockableTabPrimitive,
    DockableTabSetContent as DockableTabSetContentPrimitive,
    DockableTabSet as DockableTabSetPrimitive,
    type DockableTypes,
    injectDockable,
    injectModelState,
    injectTabOverflow,
    MAIN_LAYOUT,
    type Model,
    type PanelsContext,
    type RowNode,
    type TabContainer,
    type TabOf,
    type TabsetNode,
} from "@fragiola/dockable-angular";
import {
    LucideArrowDownToLine,
    LucideChevronDown,
    LucideMaximize2,
    LucideMinimize2,
    LucideSquareArrowOutUpRight,
    LucideX,
} from "@lucide/angular";
import { ClickableButton } from "#/atoms/clickable";
import { Input } from "#/atoms/fields";
import { iconSize } from "#/atoms/icon";
import { dock } from "#/families/dock";
import { cn } from "#/lib/cn";
import { DROPDOWN_MENU } from "#/ui/dropdown-menu";
import { FieldRoot, FieldRow } from "#/ui/field";

// Dockable's parts, styled, in Angular (React's: ui/dockable/parts.tsx).
// Behaviour, accessibility, measurement and drag and drop come from
// @fragiola/dockable-angular; appearance comes from the `dock` family. A part
// is a directive on the consumer's own element composing the adapter's
// directive of the same name (`[fuiDockableTabSet]="node"` over
// `[dockableTabSet]`), its inputs and outputs forwarded, adding only its
// member's classes.
//
// Where React's part wraps a children function and fills in a default (the
// styled splitter of every row, a border's styled panel area, a tab list's
// overflow that follows its layout), the part is a `contents` component that
// renders the adapter's directive on an element of its own, with the
// adapter's template directive inside: the consumer gives it an
// `<ng-template let-node>` (Row), `<ng-template let-tab>` (TabList) or
// `<ng-template let-border>` (Borders) child — React's children function —
// and the part renders it there. The panel layer is `<ng-template
// fuiDockablePanels let-tab>`; a popout window's layout is the adapter's
// `<ng-template dockablePopout let-layout>` holding `<div
// [fuiDockablePopout]="layout">`: a window's parts are declared inside its
// layout, which gives them the window's engine.
//
// The pieces the package leaves to the app — a tab's close button, the
// tabset's maximize button, the overflow menu, a tab's rename field, the
// popout trigger — are parts here too, built on Clickable, DropdownMenu,
// Field and Input. Each asks the model before it renders (`model.can`) and
// acts through a command (`model.run`), so a middleware veto or a pinned tab
// hides the button instead of leaving one that does nothing. They read the
// model through `injectModelState`, which updates them when the answer
// changes. Their accessible names are English defaults; a consumer's
// `aria-label` wins.
//
// The model API (createModel, commands, types, injectDockable…) is not
// re-exported: it is imported from the package, the single source for it.

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** A part's own classes, merged with the consumer's `class`. */
@Directive({ host: { "[class]": "classes()" } })
abstract class DockablePart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected abstract readonly own: ClassValue;
    protected readonly classes = computed(() => cn(this.own, this.userClass()));
}

/**
 * The injector of the element it sits on (`#at="fuiDockableInjector"`): a
 * consumer's template rendered there through `ngTemplateOutletInjector`
 * reaches what the element provides (a tab list's orientation), which its
 * own declaration place does not.
 */
@Directive({
    selector: "[fuiDockableInjector]",
    exportAs: "fuiDockableInjector",
})
class ElementInjector {
    readonly injector = inject(Injector);
}

/** The model's state, read again on every change (the parts ask the model in a `computed`). */
function injectRevision(): Signal<unknown> {
    return injectModelState((state) => state);
}

/**
 * Root — the layout's root: `<div [fuiDockableRoot]="model">`. Every row's
 * splitter is the styled one (Row's). The popout host page the item
 * installs lands in the project root's public/, served at `/popout.html`:
 * give `popoutURL="/popout.html"` (under a base path, Vite:
 * `${import.meta.env.BASE_URL}popout.html`). The package's own default is
 * relative to the page ("popout.html"), which a nested route would resolve
 * to a 404; a directive cannot default an input it forwards, so
 * Template.Simple gives `/popout.html`, as React's Root does.
 */
@Directive({
    selector: "[fuiDockableRoot]",
    hostDirectives: [
        {
            directive: DockableRootPrimitive,
            inputs: [
                "dockableRoot: fuiDockableRoot",
                "keyMap",
                "realtimeResize",
                "tabDragSpeed",
                "popoutURL",
                "supportsPopout",
                "popoutTitle",
                "openWindow",
                "popoutMirrorRoot",
                "externalDrag",
            ],
            outputs: ["popoutOpen", "popoutClose"],
        },
    ],
    host: { "data-slot": "dockable" },
})
export class DockableRoot extends DockablePart {
    protected readonly own = dock.root();
    /**
     * The palette classes of the root's `class`: in a window's document the
     * root is not an ancestor, so the window's floor repeats them (Popout).
     */
    readonly palette = computed(() => {
        const value = this.userClass();
        if (typeof value !== "string") return undefined;
        return (
            value
                .split(/\s+/)
                .filter((name) => name.startsWith("palette-"))
                .join(" ") || undefined
        );
    });
}

/**
 * Splitter — between two children of a row, or between a border's panel
 * and the layout: `<div [fuiDockableSplitter]="row" [index]="1">`. A
 * splitter has no name of its own (`role="separator"`): "Resize" unless the
 * consumer gives one. It draws the handle's mark (`dock.splitterMark`, the
 * Splitter's grip) unless the consumer gives content of its own.
 */
@Component({
    selector: "[fuiDockableSplitter]",
    hostDirectives: [
        {
            directive: DockableSplitterPrimitive,
            inputs: ["dockableSplitter: fuiDockableSplitter", "index"],
        },
    ],
    host: {
        "data-slot": "dockable-splitter",
        "[attr.aria-label]": "ariaLabel()",
    },
    template: `<ng-content><span data-slot="dockable-splitter-mark" aria-hidden="true" [class]="mark"></span></ng-content>`,
})
export class DockableSplitter extends DockablePart {
    readonly ariaLabel = input("Resize", { alias: "aria-label" });
    protected readonly own = dock.splitter();
    protected readonly mark = dock.splitterMark();
}

/**
 * Row — a row lays its children out by weight; the root row carries the
 * gutter. `<div fuiDockableRow>` is the layout's root row, `<div
 * [fuiDockableRow]="node">` a nested one. Its `<ng-template let-node>`
 * renders each child (a tabset or a nested row: React's children function);
 * a nested row with none of its own uses its parent row's, so the recursion
 * is one template. Every splitter it inserts is the styled one (React's
 * Root `renderSplitter`).
 */
@Component({
    selector: "[fuiDockableRow]",
    imports: [
        NgTemplateOutlet,
        DockableRowPrimitive,
        DockableRowChildPrimitive,
        DockableRowSplitterPrimitive,
        DockableSplitter,
    ],
    host: { class: "contents" },
    template: `
        <div [dockableRow]="node()" [splitter]="splitter()" data-slot="dockable-row" [class]="classes()">
            <ng-template dockableRowChild let-node>
                <ng-container [ngTemplateOutlet]="child() ?? null" [ngTemplateOutletContext]="{ $implicit: node, node }" />
            </ng-template>
            <ng-template dockableRowSplitter let-node="node" let-index="index">
                <div [fuiDockableSplitter]="node" [index]="index"></div>
            </ng-template>
        </div>
    `,
})
export class DockableRow {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    /** The row to render; none (a bare attribute) is the layout's root row. */
    readonly node = input<RowNode<AnyTypes> | "" | undefined>(undefined, {
        alias: "fuiDockableRow",
    });
    /** `false` renders no splitters. */
    readonly splitter = input(true, { transform: booleanAttribute });
    private readonly own = contentChild(TemplateRef, { descendants: false });
    readonly #parent = inject(DockableRow, { skipSelf: true, optional: true });
    /** The child template: the row's own, else its parent row's. */
    readonly child: Signal<TemplateRef<unknown> | undefined> = computed(
        () => this.own() ?? this.#parent?.child(),
    );
    protected readonly classes = computed(() =>
        cn(dock.row(), this.userClass()),
    );
}

/** TabSet — a tabset: `<div [fuiDockableTabSet]="node">`, a flex item of its row. */
@Directive({
    selector: "[fuiDockableTabSet]",
    hostDirectives: [
        {
            directive: DockableTabSetPrimitive,
            inputs: ["dockableTabSet: fuiDockableTabSet"],
        },
    ],
    host: { "data-slot": "dockable-tabset" },
})
export class DockableTabSet extends DockablePart {
    protected readonly own = dock.tabset();
}

/**
 * TabSetHeader — the bar above a tabset's content, not a primitive: the
 * place for the tab list, the overflow trigger and the actions.
 */
@Directive({
    selector: "[fuiDockableTabSetHeader]",
    host: { "data-slot": "dockable-tabset-header" },
})
export class DockableTabSetHeader extends DockablePart {
    protected readonly own = dock.header();
}

/**
 * TabList — the tab strip of a tabset or a border: `<div fuiDockableTabList
 * aria-label="Tabs">` with an `<ng-template let-tab>` that renders each tab.
 * In a popout window the strip keeps every tab and scrolls (`overflow`
 * defaults to false there): the overflow menu is a DropdownMenu, whose popup
 * portals into the main document's body — it would open in the other
 * window. In the main layout Dockable manages overflow, as by default. An
 * explicit `overflow` wins either way.
 */
@Component({
    selector: "[fuiDockableTabList]",
    imports: [
        NgTemplateOutlet,
        DockableTabListPrimitive,
        DockableTabListItemPrimitive,
        ElementInjector,
    ],
    host: { class: "contents", "[attr.aria-label]": "null" },
    template: `
        <div
            dockableTabList
            fuiDockableInjector
            #at="fuiDockableInjector"
            [orientation]="orientation()"
            [overflow]="managed()"
            data-slot="dockable-tab-list"
            [attr.aria-label]="ariaLabel()"
            [class]="classes()"
        >
            <ng-template dockableTabListItem let-tab>
                <ng-container
                    [ngTemplateOutlet]="item() ?? null"
                    [ngTemplateOutletContext]="{ $implicit: tab, tab }"
                    [ngTemplateOutletInjector]="at.injector"
                />
            </ng-template>
        </div>
    `,
})
export class DockableTabList {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    readonly ariaLabel = input<string | undefined>(undefined, {
        alias: "aria-label",
    });
    /** The direction the tabs run, for the arrow keys (default: the container's). */
    readonly orientation = input<"horizontal" | "vertical" | undefined>(
        undefined,
    );
    /** Tab overflow (default: managed in the main layout, a scrolling strip in a window). */
    readonly overflow = input<boolean | undefined>(undefined);
    protected readonly item = contentChild(TemplateRef, { descendants: false });
    readonly #layoutId = injectDockable().layoutId;
    protected readonly managed = computed(
        () => this.overflow() ?? this.#layoutId() === MAIN_LAYOUT,
    );
    protected readonly classes = computed(() =>
        cn(
            this.managed() ? dock.tabList() : dock.scrollingTabList(),
            this.userClass(),
        ),
    );
}

/**
 * Tab — a tab button: `<div [fuiDockableTab]="tab">`. It carries the active
 * tabset's marker after its content, so a hand-composed layout marks it
 * too. `(renameRequest)` is the adapter's (F2).
 */
@Component({
    selector: "[fuiDockableTab]",
    hostDirectives: [
        {
            directive: DockableTabPrimitive,
            inputs: ["dockableTab: fuiDockableTab"],
            outputs: ["renameRequest"],
        },
    ],
    host: { "data-slot": "dockable-tab" },
    template: `<ng-content /><span aria-hidden="true" [class]="marker"></span>`,
})
export class DockableTab extends DockablePart {
    protected readonly own = dock.tab();
    protected readonly marker = dock.tabMarker();
}

/** TabLabel — a tab's text. */
@Directive({
    selector: "[fuiDockableTabLabel]",
    host: { "data-slot": "dockable-tab-label" },
})
export class DockableTabLabel extends DockablePart {
    protected readonly own = dock.tabLabel();
}

/** TabSetContent — the tabset's content area, which the selected tab's panel covers. */
@Directive({
    selector: "[fuiDockableTabSetContent]",
    hostDirectives: [DockableTabSetContentPrimitive],
    host: { "data-slot": "dockable-tabset-content" },
})
export class DockableTabSetContent {}

/**
 * Panels — the panel layer: `<ng-template fuiDockablePanels let-tab>`, once,
 * directly inside the root, holding the tab's `[fuiDockablePanel]`. Given
 * the model (`[fuiDockablePanels]="model"`), the tab is typed by its
 * registry. No element, no style.
 */
@Directive({
    selector: "[fuiDockablePanels]",
    hostDirectives: [
        { directive: DockablePanelsPrimitive, inputs: ["renderOnDemand"] },
    ],
})
export class DockablePanels<T extends DockableTypes = AnyTypes> {
    /** The model, to type the template's tab by its registry (optional). */
    readonly typedBy = input<Model<T> | "" | undefined>(undefined, {
        alias: "fuiDockablePanels",
    });

    static ngTemplateContextGuard<T extends DockableTypes>(
        _directive: DockablePanels<T>,
        _context: unknown,
    ): _context is PanelsContext<T> {
        return true;
    }
}

/** Panel — a tab's content panel: `<div [fuiDockablePanel]="tab">…</div>`. */
@Directive({
    selector: "[fuiDockablePanel]",
    hostDirectives: [
        {
            directive: DockablePanelPrimitive,
            inputs: [
                "dockablePanel: fuiDockablePanel",
                "scrollable",
                "remountInWindow",
            ],
        },
    ],
    host: { "data-slot": "dockable-panel" },
})
export class DockablePanel extends DockablePart {
    protected readonly own = dock.panel();
}

/** DropIndicator — the drop outline of a drag. */
@Directive({
    selector: "[fuiDockableDropIndicator]",
    hostDirectives: [DockableDropIndicatorPrimitive],
    host: { "data-slot": "dockable-drop-indicator" },
})
export class DockableDropIndicator extends DockablePart {
    protected readonly own = dock.dropIndicator();
}

/** EdgeIndicator — the band along one edge where a drop docks: `<div fuiDockableEdgeIndicator="top">`. */
@Directive({
    selector: "[fuiDockableEdgeIndicator]",
    hostDirectives: [
        {
            directive: DockableEdgeIndicatorPrimitive,
            inputs: ["dockableEdgeIndicator: fuiDockableEdgeIndicator"],
        },
    ],
    host: { "data-slot": "dockable-edge-indicator" },
})
export class DockableEdgeIndicator extends DockablePart {
    protected readonly own = dock.edgeIndicator();
}

/** Border — a border's strip: `<div [fuiDockableBorder]="border">`, holding its TabList. */
@Directive({
    selector: "[fuiDockableBorder]",
    hostDirectives: [
        {
            directive: DockableBorderPrimitive,
            inputs: ["dockableBorder: fuiDockableBorder", "tabDirection"],
        },
    ],
    host: { "data-slot": "dockable-border" },
})
export class DockableBorder extends DockablePart {
    protected readonly own = dock.border();
}

/**
 * BorderContent — where a border's panel opens: `<div
 * [fuiDockableBorderContent]="border">`. Its splitter is the styled one.
 */
@Component({
    selector: "[fuiDockableBorderContent]",
    imports: [
        DockableBorderContentPrimitive,
        DockableBorderSplitterPrimitive,
        DockableSplitter,
    ],
    host: { class: "contents" },
    template: `
        <div [dockableBorderContent]="node()" [splitter]="splitter()" data-slot="dockable-border-content" [class]="classes()">
            <ng-template dockableBorderSplitter let-node>
                <div [fuiDockableSplitter]="node"></div>
            </ng-template>
        </div>
    `,
})
export class DockableBorderContent {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    readonly node = input.required<BorderNode<AnyTypes>>({
        alias: "fuiDockableBorderContent",
    });
    /** `false` renders no splitter (the panel keeps its size). */
    readonly splitter = input(true, { transform: booleanAttribute });
    protected readonly classes = computed(() =>
        cn(dock.borderContent(), this.userClass()),
    );
}

/**
 * Borders — the frame that places the borders around the main layout:
 * `<div fuiDockableBorders>` with the root row inside and an
 * `<ng-template let-border>` that renders a border's strip (React's
 * `renderBar`). Structural: it only defaults each border's panel area to
 * the styled one.
 */
@Component({
    selector: "[fuiDockableBorders]",
    imports: [
        NgTemplateOutlet,
        DockableBordersPrimitive,
        DockableBordersBarPrimitive,
        DockableBordersContentPrimitive,
        DockableBorderContent,
    ],
    host: { class: "contents" },
    template: `
        <div dockableBorders>
            <ng-template dockableBordersBar let-border>
                <ng-container [ngTemplateOutlet]="bar() ?? null" [ngTemplateOutletContext]="contextOf(border)" />
            </ng-template>
            <ng-template dockableBordersContent let-border>
                <div [fuiDockableBorderContent]="border"></div>
            </ng-template>
            <ng-content />
        </div>
    `,
})
export class DockableBorders {
    protected readonly bar = contentChild(TemplateRef, { descendants: false });

    /** The bar template's context: the border (`let-border`). */
    protected contextOf(node: BorderNode<AnyTypes>) {
        return { $implicit: node, border: node };
    }
}

/**
 * Popout — a popout window's layout, inside the adapter's `<ng-template
 * dockablePopout let-layout>`: `<div [fuiDockablePopout]="layout">`, holding
 * the window's row and drop indicator. A window's floor wears the root's
 * palette class (a string `class` on Root), so a re-tinted layout keeps its
 * colours when a tab pops out.
 */
@Directive({
    selector: "[fuiDockablePopout]",
    hostDirectives: [
        {
            directive: DockablePopoutLayoutPrimitive,
            inputs: ["dockablePopoutLayout: fuiDockablePopout"],
        },
    ],
    host: { "data-slot": "dockable-popout", "[class]": "classes()" },
})
export class DockablePopout {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    readonly #root = inject(DockableRoot, { optional: true });
    protected readonly classes = computed(() =>
        cn(dock.popoutRoot(), this.#root?.palette(), this.userClass()),
    );
}

/** TabSetActions — the header's buttons, after the tab list and the overflow trigger. */
@Directive({
    selector: "[fuiDockableTabSetActions]",
    host: { "data-slot": "dockable-tabset-actions" },
})
export class DockableTabSetActions extends DockablePart {
    protected readonly own = dock.actions();
}

/**
 * TabClose — a tab's close button (`<div fuiDockableTabClose [node]="tab">`),
 * rendered only while `tab.close` would apply (the tab's closable, not
 * pinned, no veto). The tab stays the tab stop — Ctrl+Delete closes it from
 * the keyboard (Dockable's keyMap) — so the button is out of the tab
 * sequence, and a press on it neither selects the tab nor activates its
 * tabset. Its content replaces the icon.
 */
@Component({
    selector: "[fuiDockableTabClose]",
    imports: [ClickableButton, LucideX],
    host: { class: "contents", "[attr.aria-label]": "null" },
    template: `
        @if (closeable()) {
            <button
                fuiClickableButton
                variant="icon"
                size="xs"
                shape="square"
                tabindex="-1"
                data-slot="dockable-tab-close"
                [attr.aria-label]="ariaLabel() ?? 'Close ' + node().label"
                [class]="classes()"
                (pointerdown)="$event.stopPropagation()"
                (click)="close($event)"
            >
                <ng-content><svg lucideX [class]="icon"></svg></ng-content>
            </button>
        }
    `,
})
export class DockableTabClose {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    readonly ariaLabel = input<string | undefined>(undefined, {
        alias: "aria-label",
    });
    /** The tab it closes. */
    readonly node = input.required<TabOf<AnyTypes>>();
    readonly #model = injectDockable().model;
    readonly #revision = injectRevision();
    protected readonly closeable = computed(() => {
        this.#revision();
        return this.#model().can("tab.close", { tabId: this.node().id });
    });
    protected readonly icon = iconSize.buttonSm;
    protected readonly classes = computed(() =>
        cn(dock.tabAction(), this.userClass()),
    );

    protected close(event: MouseEvent): void {
        event.stopPropagation();
        this.#model().run("tab.close", { tabId: this.node().id });
    }
}

/**
 * MaximizeTrigger — maximizes the tabset, or restores the layout when it is
 * the maximized one: a toggle (`aria-pressed`), so its name stays the same.
 * Rendered only while the model allows the change (a tabset alone in its
 * layout cannot maximize). Its content replaces the icon.
 */
@Component({
    selector: "[fuiDockableMaximizeTrigger]",
    imports: [ClickableButton, LucideMaximize2, LucideMinimize2],
    host: { class: "contents", "[attr.aria-label]": "null" },
    template: `
        @if (allowed()) {
            <button
                fuiClickableButton
                variant="icon"
                size="sm"
                shape="square"
                data-slot="dockable-maximize-button"
                [attr.aria-label]="ariaLabel()"
                [attr.aria-pressed]="maximized()"
                [class]="userClass()"
                (click)="toggle()"
            >
                <ng-content>
                    @if (maximized()) {
                        <svg lucideMinimize2 [class]="icon"></svg>
                    } @else {
                        <svg lucideMaximize2 [class]="icon"></svg>
                    }
                </ng-content>
            </button>
        }
    `,
})
export class DockableMaximizeTrigger {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    readonly ariaLabel = input("Maximize", { alias: "aria-label" });
    /** The tabset it maximizes. */
    readonly node = input.required<TabsetNode<AnyTypes>>();
    readonly #model = injectDockable().model;
    readonly #revision = injectRevision();
    protected readonly maximized = computed(() => {
        this.#revision();
        return this.#model().is("tabset-maximized", {
            tabsetId: this.node().id,
        });
    });
    protected readonly allowed = computed(() =>
        this.#model().can("tabset.maximize", {
            tabsetId: this.node().id,
            value: !this.maximized(),
        }),
    );
    protected readonly icon = iconSize.buttonSm;

    protected toggle(): void {
        this.#model().run("tabset.maximize", {
            tabsetId: this.node().id,
            value: !this.maximized(),
        });
    }
}

/**
 * TabRename — a tab's rename field, the UI Dockable leaves to the app: the
 * registry's Input in a Field frame (rule 3: the frame is Field.Row, the
 * control carries no body), as Tree's Rename. Render it inside the Tab in
 * place of its label while the tab renames — the tab's `(renameRequest)`
 * (F2) or a double click opens it, after `model.can("tab.rename")`. It opens
 * with the label, focused and selected; Enter runs `tab.rename` and Escape
 * cancels, both giving focus back to the tab; leaving it commits. A name the
 * model refuses, or an empty one, marks the field invalid (`data-invalid` on
 * Field.Root turns it danger) and keeps it open. Dockable 0.4 keeps an
 * editor's keys and pointer inside a tab button: they are not tab keys
 * there. Named "Rename <label>" unless given an `aria-label`. `(done)`
 * (React's `onDone`) is emitted when the editor closes: committed, cancelled
 * or left. The `class` goes to the Input.
 */
@Component({
    selector: "[fuiDockableTabRename]",
    imports: [FieldRoot, FieldRow, Input],
    host: { class: "contents", "[attr.aria-label]": "null" },
    template: `
        <div fuiFieldRoot [invalid]="invalid()" data-slot="dockable-tab-rename" [class]="rename">
            <div fuiFieldRow [class]="frame">
                <input
                    #field
                    fuiInput
                    [value]="value()"
                    [attr.aria-label]="ariaLabel() ?? 'Rename ' + node().label"
                    [class]="inputClasses()"
                    (valueChange)="edit($event)"
                    (keydown)="keydown($event)"
                    (blur)="blur()"
                />
            </div>
        </div>
    `,
})
export class DockableTabRename implements OnInit {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    readonly ariaLabel = input<string | undefined>(undefined, {
        alias: "aria-label",
    });
    /** The tab it renames. */
    readonly node = input.required<TabOf<AnyTypes>>();
    /** The editor closed: committed, cancelled or left. */
    readonly done = output();
    readonly #model = injectDockable().model;
    private readonly field =
        viewChild.required<ElementRef<HTMLInputElement>>("field");
    protected readonly value = signal("");
    protected readonly invalid = signal(false);
    // Enter and Escape move focus to the tab, which blurs the field: the
    // blur must not commit a second time.
    #settled = false;
    protected readonly rename = dock.tabRename();
    protected readonly frame = dock.tabRenameFrame();
    protected readonly inputClasses = computed(() =>
        cn(dock.tabRenameInput(), this.userClass()),
    );

    constructor() {
        afterNextRender(() => {
            const element = this.field().nativeElement;
            element.focus();
            element.select();
        });
    }

    ngOnInit(): void {
        this.value.set(this.node().label);
    }

    protected edit(value: string): void {
        this.value.set(value);
        this.invalid.set(false);
    }

    protected keydown(event: KeyboardEvent): void {
        if (event.defaultPrevented) return;
        if (event.key === "Enter") {
            event.preventDefault();
            if (this.#commit()) this.#close(true);
        } else if (event.key === "Escape") {
            event.preventDefault();
            this.#close(true);
        }
    }

    protected blur(): void {
        if (this.#settled) return;
        // a refused name is dropped when the field is left
        this.#commit();
        this.#close(false);
    }

    #close(refocus: boolean): void {
        this.#settled = true;
        const tab =
            this.field().nativeElement.closest<HTMLElement>("[role=tab]");
        this.done.emit();
        if (refocus) tab?.focus();
    }

    // true when the name was taken (or unchanged)
    #commit(): boolean {
        const node = this.node();
        const label = this.value().trim();
        if (label === node.label) return true;
        const payload = { tabId: node.id, label };
        if (label === "" || !this.#model().can("tab.rename", payload)) {
            this.invalid.set(true);
            return false;
        }
        this.#model().run("tab.rename", payload);
        return true;
    }
}

/**
 * PopoutTrigger — pops the selected tab out into a window and, in a
 * window, docks it back; inside a tabset or a border. The adapter hides it
 * when neither is possible; here it is a Clickable whose name and icon
 * follow its mode. `target` and `node` are the adapter's. Its content
 * replaces the icon.
 */
@Component({
    selector: "[fuiDockablePopoutTrigger]",
    imports: [
        ClickableButton,
        DockablePopoutTriggerPrimitive,
        LucideArrowDownToLine,
        LucideSquareArrowOutUpRight,
    ],
    host: { class: "contents", "[attr.aria-label]": "null" },
    template: `
        <button
            fuiClickableButton
            variant="icon"
            size="sm"
            shape="square"
            dockablePopoutTrigger
            #trigger="dockablePopoutTrigger"
            [target]="target()"
            [node]="node()"
            data-slot="dockable-popout-button"
            [attr.aria-label]="ariaLabel() ?? (trigger.state()?.mode === 'dock' ? 'Dock back' : 'Pop out')"
            [class]="userClass()"
        >
            <ng-content>
                @if (trigger.state()?.mode === "dock") {
                    <svg lucideArrowDownToLine [class]="icon"></svg>
                } @else {
                    <svg lucideSquareArrowOutUpRight [class]="icon"></svg>
                }
            </ng-content>
        </button>
    `,
})
export class DockablePopoutTrigger {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    readonly ariaLabel = input<string | undefined>(undefined, {
        alias: "aria-label",
    });
    /** `"tab"` (default) pops out one tab; `"tabset"` the whole tabset. */
    readonly target = input<"tabset" | "tab" | undefined>(undefined);
    /** The tab to act on (default: the enclosing tabset's or border's selected tab). */
    readonly node = input<TabOf<AnyTypes> | undefined>(undefined);
    protected readonly icon = iconSize.buttonSm;
}

/**
 * TabOverflowTrigger — the button that lists the tabs that do not fit. The
 * adapter shows it only while tabs are hidden and reserves its width in the
 * strip; it shows how many. Its content replaces the count and chevron.
 */
@Component({
    selector: "[fuiDockableTabOverflowTrigger]",
    imports: [
        ClickableButton,
        DockableTabOverflowTriggerPrimitive,
        LucideChevronDown,
    ],
    host: { class: "contents", "[attr.aria-label]": "null" },
    template: `
        <button
            fuiClickableButton
            variant="ghost"
            size="sm"
            dockableTabOverflowTrigger
            #trigger="dockableTabOverflowTrigger"
            data-slot="dockable-tab-overflow-trigger"
            [attr.aria-label]="ariaLabel() ?? trigger.state().hiddenTabs.length + ' more tabs'"
            [class]="userClass()"
        >
            <ng-content>
                {{ trigger.state().hiddenTabs.length }}
                <svg lucideChevronDown [class]="icon"></svg>
            </ng-content>
        </button>
    `,
})
export class DockableTabOverflowTrigger {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    readonly ariaLabel = input<string | undefined>(undefined, {
        alias: "aria-label",
    });
    protected readonly icon = iconSize.buttonSm;
}

/**
 * TabOverflowMenu — the overflow trigger as a DropdownMenu of the hidden
 * tabs, of a tabset or a border (`node`). Choosing one runs `tab.select`,
 * which brings it into the strip.
 */
@Component({
    selector: "[fuiDockableTabOverflowMenu]",
    imports: [
        ClickableButton,
        DockableTabOverflowTriggerPrimitive,
        DROPDOWN_MENU,
        LucideChevronDown,
    ],
    host: { class: "contents", "[attr.aria-label]": "null" },
    template: `
        <ng-container fuiDropdownMenuRoot>
            <button
                fuiDropdownMenuTrigger
                fuiClickableButton
                variant="ghost"
                size="sm"
                dockableTabOverflowTrigger
                data-slot="dockable-tab-overflow-trigger"
                [attr.aria-label]="ariaLabel() ?? overflow.hiddenTabs().length + ' more tabs'"
                [class]="userClass()"
            >
                {{ overflow.hiddenTabs().length }}
                <svg lucideChevronDown [class]="icon"></svg>
            </button>
            <ng-template fuiDropdownMenuContent [align]="'end'">
                @for (tab of overflow.hiddenTabs(); track tab.id) {
                    <div fuiDropdownMenuItem (click)="select(tab)">
                        <span [class]="label">{{ tab.label }}</span>
                    </div>
                }
            </ng-template>
        </ng-container>
    `,
})
export class DockableTabOverflowMenu {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    readonly ariaLabel = input<string | undefined>(undefined, {
        alias: "aria-label",
    });
    /** The tabset or border whose hidden tabs it lists. */
    readonly node = input.required<TabContainer<AnyTypes>>();
    readonly #model = injectDockable().model;
    protected readonly overflow = injectTabOverflow(() => this.node());
    protected readonly icon = iconSize.buttonSm;
    protected readonly label = dock.tabLabel();

    protected select(tab: TabOf<AnyTypes>): void {
        this.#model().run("tab.select", { tabId: tab.id });
    }
}

/** DragGroup — layouts of different models that exchange tabs; `(transfer)` is the adapter's. */
@Directive({
    selector: "[fuiDockableDragGroup]",
    hostDirectives: [
        { directive: DockableDragGroupPrimitive, outputs: ["transfer"] },
    ],
})
export class DockableDragGroup {}

/** DragSource — an element dragged into a layout to create a tab: `[fuiDockableDragSource]="model" [tab]="…"`. */
@Directive({
    selector: "[fuiDockableDragSource]",
    hostDirectives: [
        {
            directive: DockableDragSourcePrimitive,
            inputs: [
                "dockableDragSource: fuiDockableDragSource",
                "tab",
                "disabled",
            ],
            outputs: ["dropped"],
        },
    ],
})
export class DockableDragSource {}

/** DropZone — a place a drag of the layout drops for the app to handle: `[fuiDockableDropZone]="model"`. */
@Directive({
    selector: "[fuiDockableDropZone]",
    hostDirectives: [
        {
            directive: DockableDropZonePrimitive,
            inputs: ["dockableDropZone: fuiDockableDropZone", "accepts"],
            outputs: ["dropped"],
        },
    ],
})
export class DockableDropZone {}
