import {
    Component,
    computed,
    Injector,
    inject,
    input,
    type OnInit,
    runInInjectionContext,
    type Signal,
    signal,
} from "@angular/core";
import {
    type BreakpointInfo,
    type GridLayoutRef,
    injectBreakpoint,
} from "@fragiola/grid-layout-angular";
import {
    LucideChartLine,
    LucideDynamicIcon,
    LucideGauge,
    type LucideIcon,
    LucideListChecks,
    LucideStickyNote,
} from "@lucide/angular";
import {
    MIN_SIZE,
    WIDGET_KINDS,
    WIDGETS,
    type WidgetKind,
} from "#/blocks/builder-01/data";
import { GRID_LAYOUT } from "#/ui/grid-layout";
import { Kbd } from "#/ui/kbd";

const ICONS: Record<WidgetKind, LucideIcon> = {
    metric: LucideGauge,
    chart: LucideChartLine,
    tasks: LucideListChecks,
    note: LucideStickyNote,
};

// The widgets to bring in: each is a drag source outside the grid, so it
// takes the grid's `gridLayoutRef`. Drag one onto the canvas, or Tab to it
// and press Enter, place it with the arrows and press Enter again. A new
// widget is never wider than the grid's columns (one on a phone). The host
// is the `<aside>` (`<aside fuiWidgetCatalog>`).
@Component({
    selector: "[fuiWidgetCatalog]",
    imports: [GRID_LAYOUT, Kbd, LucideDynamicIcon],
    host: {
        class: "flex shrink-0 flex-col gap-3 border-b border-palette-line p-4 @3xl:w-56 @3xl:border-e @3xl:border-b-0",
        "[attr.aria-labelledby]": "hintId() + '-title'",
    },
    template: `
        <h2 [id]="hintId() + '-title'" [class]="title">Widgets</h2>
        <ul [class]="list">
            @for (source of sources(); track source.kind) {
                <li [class]="entry">
                    <div
                        [fuiGridLayoutDragSource]="source.item"
                        [gridLayoutRef]="gridLayoutRef()"
                        [itemId]="nextId()(source.kind)"
                        [data]="source.kind"
                        [attr.aria-label]="source.label"
                        [attr.aria-describedby]="hintId()"
                        [class]="sourceClass"
                    >
                        <svg [lucideIcon]="source.icon" aria-hidden="true"></svg>
                        <span [class]="name">{{ source.title }}</span>
                    </div>
                </li>
            }
        </ul>
        <p [id]="hintId()" [class]="hint">
            Drag a widget onto the canvas, or focus it and press <kbd fuiKbd>Enter</kbd>, move it with the arrows and press <kbd fuiKbd>Enter</kbd> again. On a card, <kbd fuiKbd>Space</kbd> grabs it and <kbd fuiKbd>Shift</kbd> with the arrows resizes it.
        </p>
    `,
})
export class WidgetCatalog implements OnInit {
    readonly gridLayoutRef = input.required<GridLayoutRef>();
    readonly nextId = input.required<(kind: WidgetKind) => string>();
    readonly hintId = input.required<string>();
    protected readonly title = "text-sm font-medium";
    protected readonly list = "grid grid-cols-2 gap-2 @3xl:grid-cols-1";
    protected readonly entry = "min-w-0";
    protected readonly sourceClass = "w-full";
    protected readonly name = "truncate";
    protected readonly hint = "text-xs text-palette-accent/85";
    readonly #injector = inject(Injector);
    // The grid's breakpoint, read through the ref the input gives (React's
    // `useBreakpoint(gridLayoutRef)`): the package takes the ref itself, so
    // it is injected once the input is set.
    readonly #breakpoint = signal<
        Signal<BreakpointInfo | undefined> | undefined
    >(undefined);
    protected readonly sources = computed(() => {
        const cols = this.#breakpoint()?.()?.cols ?? 12;
        return WIDGET_KINDS.map((kind) => {
            const { title, description, w, h } = WIDGETS[kind];
            return {
                kind,
                title,
                icon: ICONS[kind],
                label: `${title} widget: ${description}`,
                item: {
                    w: Math.min(w, cols),
                    h,
                    minW: Math.min(MIN_SIZE.minW, cols),
                    minH: MIN_SIZE.minH,
                },
            };
        });
    });

    ngOnInit(): void {
        const ref = this.gridLayoutRef();
        this.#breakpoint.set(
            runInInjectionContext(this.#injector, () => injectBreakpoint(ref)),
        );
    }
}
