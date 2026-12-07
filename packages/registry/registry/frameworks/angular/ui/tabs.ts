import {
    booleanAttribute,
    Component,
    computed,
    Directive,
    inject,
    input,
} from "@angular/core";
import {
    TabsIndicator as TabsIndicatorPrimitive,
    TabsList as TabsListPrimitive,
    TabsPanel as TabsPanelPrimitive,
    TabsRoot as TabsRootPrimitive,
    TabsTab as TabsTabPrimitive,
} from "@fragiola/primitives-angular/tabs";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";

// Tabs — a strip of triggers where one is current, with an animated
// indicator, in Angular (React's: ui/tabs.tsx, which says why there is no
// navigation family). The indicator reads the CSS variables the primitive
// measures (--active-tab-left/top/width/height), so it follows resize and
// RTL; orientation and keyboard are the primitive's. Each part is a
// directive on the consumer's own element:
//
//   <div fuiTabsRoot defaultValue="account">        `[(value)]`, `orientation`
//     <div fuiTabsList>
//       <button fuiTabsTab value="account">Account</button>
//       <span fuiTabsIndicator></span>                the underline is rendered inside it
//     </div>
//     <div fuiTabsPanel value="account">…</div>      the panel is rendered inside it while selected
//   </div>

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** A part's own classes, merged with the consumer's `class`. */
@Directive({ host: { "[class]": "classes()" } })
abstract class TabsPart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected abstract readonly own: ClassValue;
    protected readonly classes = computed(() => cn(this.own, this.userClass()));
}

@Directive({
    selector: "[fuiTabsRoot]",
    hostDirectives: [
        {
            directive: TabsRootPrimitive,
            inputs: [
                "value",
                "defaultValue",
                "orientation",
                "activation",
                "loopFocus",
            ],
            outputs: ["valueChange", "valueChangeDetails"],
        },
    ],
    host: { "data-slot": "tabs" },
})
export class TabsRoot extends TabsPart {
    protected readonly own = "flex flex-col gap-2";
}

/**
 * List — the relative container the indicator is placed against. Its
 * line (border-b horizontal, border-e vertical) is the track the
 * indicator sits on.
 */
@Directive({
    selector: "[fuiTabsList]",
    hostDirectives: [TabsListPrimitive],
    host: { "data-slot": "tabs-list" },
})
export class TabsList extends TabsPart {
    protected readonly own = cn(
        "relative flex w-fit items-center gap-1",
        "data-[orientation=horizontal]:flex-row data-[orientation=horizontal]:border-b data-[orientation=horizontal]:border-palette-line",
        "data-[orientation=vertical]:flex-col data-[orientation=vertical]:border-e data-[orientation=vertical]:border-palette-line",
    );
}

/**
 * Tab — Fragiola Primitives marks the selected tab `data-selected`;
 * `foundation.current()` keys on `data-active`, which this part adds. No
 * typography of its own; the active state is `bg-palette-soft` (a role).
 * `-mb-px` (horizontal) pulls the tab over the list's line, so the active
 * tab's background covers it.
 */
@Directive({
    selector: "[fuiTabsTab]",
    hostDirectives: [
        { directive: TabsTabPrimitive, inputs: ["value", "disabled"] },
    ],
    host: {
        "data-slot": "tabs-tab",
        "[attr.data-active]": "tab.state().selected ? '' : null",
    },
})
export class TabsTab extends TabsPart {
    protected readonly tab = inject(TabsTabPrimitive);
    protected readonly own = cn(
        foundation.hover(),
        foundation.current(),
        foundation.focusInset(),
        "relative inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium text-palette-accent/85 select-none transition-colors duration-150",
        "data-disabled:pointer-events-none data-disabled:opacity-50",
        "data-[orientation=horizontal]:-mb-px data-[orientation=horizontal]:rounded-b-none",
        "data-[orientation=vertical]:-ms-px data-[orientation=vertical]:rounded-e-none",
    );
}

/**
 * Indicator — placed by the CSS variables the primitive sets inline,
 * consumed through classes. Fragiola Primitives' Indicator is structural
 * (rendered once the selected tab is measured), so the consumer's element
 * holds it: the underline is a `<span>` rendered inside.
 * `bg-palette-ring` is the colour of every "on" mark.
 */
@Component({
    selector: "[fuiTabsIndicator]",
    imports: [TabsIndicatorPrimitive],
    host: { class: "contents" },
    template: `<span *tabsIndicator="renderBeforeHydration(); nonce: nonce()" data-slot="tabs-indicator" [class]="classes()"></span>`,
})
export class TabsIndicator {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    readonly renderBeforeHydration = input(false, {
        transform: booleanAttribute,
    });
    readonly nonce = input<string | undefined>(undefined);
    protected readonly classes = computed(() =>
        cn(
            "absolute rounded-sm bg-palette-ring transition-all duration-200",
            "data-[orientation=horizontal]:bottom-0 data-[orientation=horizontal]:h-0.5 data-[orientation=horizontal]:left-(--active-tab-left) data-[orientation=horizontal]:w-(--active-tab-width)",
            "data-[orientation=vertical]:inset-e-0 data-[orientation=vertical]:w-0.5 data-[orientation=vertical]:top-(--active-tab-top) data-[orientation=vertical]:h-(--active-tab-height)",
            this.userClass(),
        ),
    );
}

/**
 * Panel — a tab stop, its ring drawn inside. Fragiola Primitives' Panel is
 * structural (an inactive panel is not rendered), so the consumer's element
 * holds it: the panel is rendered inside, with the consumer's `class`,
 * while selected (`keepMounted` keeps it). Enter only: the new panel fades
 * in and slides a hair from the side the activated tab sits on
 * (`data-activation-direction`). No ending-style rule on purpose: with
 * one, the leaving panel stays and the two stack for a frame.
 */
@Component({
    selector: "[fuiTabsPanel]",
    imports: [TabsPanelPrimitive],
    host: { class: "contents" },
    template: `<div *tabsPanel="value(); keepMounted: keepMounted()" data-slot="tabs-panel" [class]="classes()"><ng-content /></div>`,
})
export class TabsPanel {
    readonly value = input.required<string>();
    readonly keepMounted = input(false, { transform: booleanAttribute });
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn(
            foundation.focusInset(),
            "flex flex-col gap-2",
            "transition-[opacity,translate] duration-200 ease-out motion-reduce:transition-none",
            "data-starting-style:opacity-0",
            "data-starting-style:data-[activation-direction=left]:-translate-x-2",
            "data-starting-style:data-[activation-direction=right]:translate-x-2",
            "data-starting-style:data-[activation-direction=up]:-translate-y-2",
            "data-starting-style:data-[activation-direction=down]:translate-y-2",
            this.userClass(),
        ),
    );
}

/** Tabs' directives and components, for a component's `imports`. */
export const TABS = [
    TabsRoot,
    TabsList,
    TabsTab,
    TabsIndicator,
    TabsPanel,
] as const;
