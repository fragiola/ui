import { NgTemplateOutlet } from "@angular/common";
import {
    booleanAttribute,
    Component,
    contentChild,
    Directive,
    Injector,
    inject,
    input,
    output,
    TemplateRef,
} from "@angular/core";
import {
    type AnyTypes,
    type BorderNode,
    DockablePopout as DockablePopoutPrimitive,
    type DockableTypes,
    type KeyMap,
    type Model,
    type OnExternalDrag,
    type OpenWindow,
    type PopoutEvent,
    type TabsetNode,
    type WindowLayout,
} from "@fragiola/dockable-angular";
import {
    DockableBorder,
    DockableBorders,
    DockableDropIndicator,
    DockableMaximizeTrigger,
    DockablePanel,
    DockablePanels,
    DockablePopout,
    DockablePopoutTrigger,
    DockableRoot,
    DockableRow,
    DockableTab,
    DockableTabClose,
    DockableTabLabel,
    DockableTabList,
    DockableTabOverflowMenu,
    DockableTabSet,
    DockableTabSetActions,
    DockableTabSetContent,
    DockableTabSetHeader,
} from "../parts";

// Dockable.Template.Simple, in Angular (React's: templates/simple.tsx) — the
// whole layout in one element, so a page does not re-assemble the tree
// every time:
//
//   <div fuiDockableTemplateSimple [model]="model" class="h-full">
//       <ng-template let-tab><app-content [tab]="tab" /></ng-template>
//   </div>
//
// Rows and tabsets (the recursion), splitters, every tab's panel, the drop
// indicator, a close button on every tabset tab that may close, the overflow
// menu, maximize, the borders the model declares (tool panels: their tabs
// open and close the panel, with no close button), and popout windows with
// their trigger, on a tabset's header and on a border's strip — each shown
// only while the model allows it. A tab's content is the consumer's
// `<ng-template let-tab>` (React's children function), rendered in its panel
// with the panel's injector, so it reaches the layout (`injectDockable()`).
// It is assembled from the Dockable parts and nothing else: a layout that
// outgrows it copies this file and edits the parts. Other templates are
// examples to copy, never registry code.
//
// The template rules (the same as React's): no style of its own, no
// appearance inputs, one `class` going to the main piece (the Root): the
// palette channel. The popout windows repeat it (Popout reads the root's
// palette). Inputs: model, the template (a tab's content) and `class`.
// Root's own inputs and outputs — popoutURL, keyMap, realtimeResize,
// supportsPopout, (popoutOpen), externalDrag… — are behaviour, forwarded to
// it; the template renders the Root in its own view (its host is
// `display: contents`), so it can give two of them React's defaults:
// popoutURL is `/popout.html`, where the item installs the host page, and
// popoutMirrorRoot is true, since the theme lives on <html> (`data-theme`)
// and a window that did not mirror it would lose it.
//
// Accessible names are the parts' English defaults ("Tabs", "Resize",
// "Close <tab>", "Maximize", "Pop out").

/** The injector of the element it sits on, for the content's template (see the header). */
@Directive({
    selector: "[fuiDockableSimpleInjector]",
    exportAs: "fuiDockableSimpleInjector",
})
class ElementInjector {
    readonly injector = inject(Injector);
}

/** A tabset: its header (tabs, overflow menu, popout, maximize) and its content area. */
@Component({
    selector: "[fuiDockableSimpleTabSet]",
    imports: [
        DockableMaximizeTrigger,
        DockablePopoutTrigger,
        DockableTab,
        DockableTabClose,
        DockableTabLabel,
        DockableTabList,
        DockableTabOverflowMenu,
        DockableTabSet,
        DockableTabSetActions,
        DockableTabSetContent,
        DockableTabSetHeader,
    ],
    host: { class: "contents" },
    template: `
        <div [fuiDockableTabSet]="node()">
            <div fuiDockableTabSetHeader>
                <div fuiDockableTabList aria-label="Tabs">
                    <ng-template let-tab>
                        <div [fuiDockableTab]="tab">
                            <span fuiDockableTabLabel>{{ tab.label }}</span>
                            <div fuiDockableTabClose [node]="tab"></div>
                        </div>
                    </ng-template>
                </div>
                <div fuiDockableTabOverflowMenu [node]="node()"></div>
                <div fuiDockableTabSetActions>
                    <div fuiDockablePopoutTrigger></div>
                    <div fuiDockableMaximizeTrigger [node]="node()"></div>
                </div>
            </div>
            <div fuiDockableTabSetContent></div>
        </div>
    `,
})
class SimpleTabSet {
    readonly node = input.required<TabsetNode<AnyTypes>>();
}

/**
 * A border's strip, with its tabs and the button that pops its open tab out
 * (Dockable 0.4: the trigger acts on a border's selected tab, and renders
 * nothing while none is open); its panel area is Borders' default.
 */
@Component({
    selector: "[fuiDockableSimpleBorder]",
    imports: [
        DockableBorder,
        DockablePopoutTrigger,
        DockableTab,
        DockableTabLabel,
        DockableTabList,
        DockableTabOverflowMenu,
    ],
    host: { class: "contents" },
    template: `
        <div [fuiDockableBorder]="node()">
            <div fuiDockableTabList aria-label="Panels">
                <ng-template let-tab>
                    <div [fuiDockableTab]="tab">
                        <span fuiDockableTabLabel>{{ tab.label }}</span>
                    </div>
                </ng-template>
            </div>
            <div fuiDockableTabOverflowMenu [node]="node()"></div>
            <div fuiDockablePopoutTrigger></div>
        </div>
    `,
})
class SimpleBorder {
    readonly node = input.required<BorderNode<AnyTypes>>();
}

@Component({
    selector: "[fuiDockableTemplateSimple]",
    imports: [
        NgTemplateOutlet,
        DockableBorders,
        DockableDropIndicator,
        DockablePanel,
        DockablePanels,
        DockablePopout,
        DockablePopoutPrimitive,
        DockableRoot,
        DockableRow,
        ElementInjector,
        SimpleBorder,
        SimpleTabSet,
    ],
    host: { class: "contents" },
    template: `
        <div
            [fuiDockableRoot]="model()"
            [popoutURL]="popoutURL()"
            [popoutMirrorRoot]="popoutMirrorRoot()"
            [keyMap]="keyMap()"
            [realtimeResize]="realtimeResize()"
            [tabDragSpeed]="tabDragSpeed()"
            [supportsPopout]="supportsPopout()"
            [popoutTitle]="popoutTitle()"
            [openWindow]="openWindow()"
            [externalDrag]="externalDrag()"
            (popoutOpen)="popoutOpen.emit($event)"
            (popoutClose)="popoutClose.emit($event)"
            [class]="userClass()"
        >
            <div fuiDockableBorders>
                <ng-template let-border>
                    <div fuiDockableSimpleBorder [node]="border"></div>
                </ng-template>
                <div fuiDockableRow>
                    <ng-template let-node>
                        @if (node.type === "row") {
                            <div [fuiDockableRow]="node"></div>
                        } @else {
                            <div fuiDockableSimpleTabSet [node]="node"></div>
                        }
                    </ng-template>
                </div>
            </div>
            <ng-template fuiDockablePanels let-tab>
                <div [fuiDockablePanel]="tab" fuiDockableSimpleInjector #at="fuiDockableSimpleInjector">
                    <ng-container
                        [ngTemplateOutlet]="content()"
                        [ngTemplateOutletContext]="{ $implicit: tab, tab }"
                        [ngTemplateOutletInjector]="at.injector"
                    />
                </div>
            </ng-template>
            <div fuiDockableDropIndicator></div>
            <ng-template dockablePopout let-layout>
                <div [fuiDockablePopout]="layout">
                    <div fuiDockableRow>
                        <ng-template let-node>
                            @if (node.type === "row") {
                                <div [fuiDockableRow]="node"></div>
                            } @else {
                                <div fuiDockableSimpleTabSet [node]="node"></div>
                            }
                        </ng-template>
                    </div>
                    <div fuiDockableDropIndicator></div>
                </div>
            </ng-template>
        </div>
    `,
})
export class DockableTemplateSimple<T extends DockableTypes = AnyTypes> {
    readonly userClass = input<string>("", { alias: "class" });
    /** The layout model (`createModel`), created once. */
    readonly model = input.required<Model<T>>();
    /** A tab's content, in its panel: `<ng-template let-tab>`. */
    protected readonly content = contentChild.required(TemplateRef, {
        descendants: false,
    });
    readonly popoutURL = input("/popout.html");
    readonly popoutMirrorRoot = input<boolean | readonly string[]>(true);
    readonly keyMap = input<KeyMap | undefined>(undefined);
    readonly realtimeResize = input(undefined, {
        transform: (value: unknown) =>
            value === undefined ? undefined : booleanAttribute(value),
    });
    readonly tabDragSpeed = input<number | undefined>(undefined);
    readonly supportsPopout = input(undefined, {
        transform: (value: unknown) =>
            value === undefined ? undefined : booleanAttribute(value),
    });
    readonly popoutTitle = input<
        ((layout: WindowLayout<T>) => string | undefined) | undefined
    >(undefined);
    readonly openWindow = input<OpenWindow | undefined>(undefined);
    readonly externalDrag = input<OnExternalDrag<T> | undefined>(undefined);
    readonly popoutOpen = output<PopoutEvent<T>>();
    readonly popoutClose = output<PopoutEvent<T>>();
}
