import {
    afterNextRender,
    booleanAttribute,
    Component,
    computed,
    DestroyRef,
    Directive,
    type ElementRef,
    effect,
    inject,
    input,
    output,
    untracked,
    viewChild,
} from "@angular/core";
import {
    type BarState,
    GanttBarDirective as GanttBarPrimitive,
    GanttCellDirective as GanttCellPrimitive,
    GanttLinkDirective as GanttLinkPrimitive,
    GanttLinksDirective as GanttLinksPrimitive,
    GanttProgressDirective as GanttProgressPrimitive,
    GanttRootDirective as GanttRootPrimitive,
    GanttRowDirective as GanttRowPrimitive,
    GanttRowsDirective as GanttRowsPrimitive,
    GanttScaleCellDirective as GanttScaleCellPrimitive,
    GanttScaleDirective as GanttScalePrimitive,
    GanttScaleRowDirective as GanttScaleRowPrimitive,
    GanttTimelineCellDirective as GanttTimelineCellPrimitive,
    GanttToggleDirective as GanttTogglePrimitive,
    type LinkState,
} from "@fragiola/gantt-angular";
import { LucideChevronRight } from "@lucide/angular";
import { iconSize } from "#/atoms/icon";
import { timeline } from "#/families/timeline";
import { cn } from "#/lib/cn";

// The Gantt chart's parts, styled, in Angular (React's: ui/gantt/parts.tsx,
// which says what each part adds). The model, the commands, the engine and
// the features come from @fragiola/gantt-angular; appearance comes from the
// `timeline` family. Each part is a directive (or, when it renders markup of
// its own, a component) on the consumer's element, composing the adapter's
// directive of the same name through `hostDirectives` and adding only its
// member's classes and its `data-slot`; the consumer's `class` is merged
// last (cn lets it win).
//
// The children functions of React's Scale, ScaleRow, Rows and Links are the
// adapter's templates (`<ng-template ganttScaleItem let-index="index">`,
// `ganttScaleRowItem let-cell`, `ganttRowsItem let-task`,
// `ganttLinksItem let-linkId`), which the GANTT array carries too. A scale
// row's list header (React's `render`) is the consumer's first children in
// the ScaleRow's element, before its `ganttScaleRowItem` template.
//
// The adapter's Bar and Link are structural (`*ganttBar`, `*ganttLink`: a
// task without dates has no bar, a link without a path no path), so their
// parts are components whose host is `display: contents` (an SVG `g` for a
// Link) and whose template renders the element React's part renders, the
// consumer's content projected inside it. Their `class` may be a function
// of the part's state, as React's className (a bar's palette per task,
// `(state) => paletteOf(state.task)`); the other parts take a value (the
// task of the Rows' template is in scope there).
//
// The package writes no text, and neither do these parts. The model API
// (createGanttModel, injectGanttRef, injectGanttValue, the features, the
// date helpers, the types) is not re-exported: it is imported from the
// package.
//
//   <div fuiGanttRoot [defaultDocument]="plan" [features]="features" aria-label="Plan">
//     <div fuiGanttScale>
//       <ng-template ganttScaleItem let-index="index">
//         <div fuiGanttScaleRow [index]="index">
//           @if (index === 0) { <div fuiGanttListHeader>Task</div> } @else { <div fuiGanttListSpacer></div> }
//           <ng-template ganttScaleRowItem let-cell>
//             <div fuiGanttScaleCell [cell]="cell">{{ label(cell) }}</div>
//           </ng-template>
//         </div>
//       </ng-template>
//     </div>
//     <div fuiGanttRows>
//       <ng-template ganttRowsItem let-task>
//         <div fuiGanttRow>
//           <div fuiGanttCell><span fuiGanttToggle></span><span fuiGanttTaskName>{{ task.data.name }}</span></div>
//           <div fuiGanttTimelineCell [attr.aria-label]="task.data.name">
//             <div fuiGanttBar><div fuiGanttProgress></div></div>
//           </div>
//         </div>
//       </ng-template>
//     </div>
//     <svg fuiGanttLinks>
//       <ng-template ganttLinksItem let-linkId><svg:g fuiGanttLink [linkId]="linkId" /></ng-template>
//     </svg>
//   </div>

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** A class: a value, or a function of a part's state (React's className). */
type ClassName<State> = ClassValue | ((state: State) => string | undefined);

// A primitive's class is a value or a function of its state: the member's
// classes go in front of either, and cn lets the consumer's win (a palette
// class the app gives a bar replaces none of the member's). Without one, the
// member's string as it is (a row renders often).
function withClass<State>(
    base: string,
    className: ClassName<State>,
): string | ((state: State) => string) {
    if (typeof className === "function") {
        return (state: State) => cn(base, className(state));
    }
    return className ? cn(base, className) : base;
}

// A part whose classes read its state (the critical path, a refused
// candidate): the member's, the state's, then the consumer's.
function withStateClass<State>(
    base: (state: State) => string,
    className: ClassName<State>,
): (state: State) => string {
    return (state: State) =>
        cn(
            base(state),
            typeof className === "function" ? className(state) : className,
        );
}

// ─── Root ───────────────────────────────────────────────────────────────────

/** Two lists of ids are the same, entry by entry. */
function sameIds(a: readonly string[], b: readonly string[]): boolean {
    return a.length === b.length && a.every((id, i) => id === b[i]);
}

// The adapter's root inputs and outputs, under React's names (`model` is
// the adapter's `ganttRoot`).
const ROOT_INPUTS = [
    "ganttRoot: model",
    "defaultDocument",
    "features",
    "now",
    "createId",
    "columns",
    "overscanRows",
    "overscanInline",
    "host",
    "ganttRef",
];
const ROOT_OUTPUTS = ["taskClick", "linkClick", "announce"];

/**
 * Root — the chart: owns the model (unless given `[model]`) and the engine,
 * and is the treegrid and its one scroll container, a panel with a default
 * height until the app gives one. Put a Scale, the Rows and the Links
 * inside (and the features' DragPreview, LinkPreview and DropIndicator).
 * The list's widths are the family's (`--gantt-name`, `--gantt-column`); a
 * class of the app's (`[--gantt-name:--spacing(64)]`) changes them. Name it
 * with `aria-label`: the package sets no names. `[defaultDocument]`,
 * `[features]`, `[columns]`, `[ganttRef]`, `(taskClick)`, `(linkClick)`,
 * `(announce)` are the adapter's. `[(selected)]` (with `selection()` in
 * the features) is React's `selected` and `onSelectedChange`: the
 * adapter's directive for it matches `[ganttRoot]` only, so the Root keeps
 * it itself, as that directive does (a new list runs `selection.set`, every
 * change of the model's selection is told).
 *
 * The spacing scale in pixels is measured from a probe ten steps square,
 * and the model's row height kept on nine of them (36px at the default
 * density), so the density axis reaches the engine; only while the
 * document leaves the row height to the chart. The package memoises a
 * link's path on its two bars, not on the row height (React's parts.tsx
 * says more), and React's Root holds its children back until the first
 * measure; here the consumer's parts exist with the Root, so the first
 * measure runs in an effect of the Root, which the change detection that
 * first renders the chart runs before its parts' (their views, the links'
 * paths among them, come from their own effects): the links are drawn at
 * the density's height. A ResizeObserver keeps it after that.
 */
@Component({
    selector: "[fuiGanttRoot]",
    exportAs: "fuiGanttRoot",
    hostDirectives: [
        {
            directive: GanttRootPrimitive,
            inputs: ROOT_INPUTS,
            outputs: ROOT_OUTPUTS,
        },
    ],
    host: {
        "data-slot": "gantt",
        "[class]": "classes()",
        "[style.--gantt-columns]": "columns()",
    },
    template: `<span aria-hidden="true" #probe [class]="probeClass"></span><ng-content />`,
})
export class GanttRoot {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly root = inject(GanttRootPrimitive);
    protected readonly probeClass = timeline.probe();
    private readonly probe =
        viewChild.required<ElementRef<HTMLElement>>("probe");
    protected readonly classes = computed(() =>
        cn(timeline.root(), this.userClass()),
    );
    protected readonly columns = computed(() => this.root.columns() ?? 1);
    /** the selected task ids (`[(selected)]`, with `selection()`) */
    readonly selected = input<readonly string[] | undefined>(undefined);
    /** the selected task ids, after every change */
    readonly selectedChange = output<readonly string[]>();

    constructor() {
        const context = this.root.context;
        const installed = () => context.commands().has("selection.set");
        // the controlled list, before the first render and on every change
        effect(() => {
            const selected = this.selected();
            const model = context.model();
            if (!selected || !installed()) return;
            untracked(() => {
                if (!sameIds(selected, model.get("selected-task-ids")))
                    model.run("selection.set", { taskIds: [...selected] });
            });
        });
        // the model's changes, once rendered
        effect((onCleanup) => {
            if (!context.rendered() || !installed()) return;
            const model = context.model();
            untracked(() => {
                let was = model.get("selected-task-ids");
                onCleanup(
                    model.subscribe(() => {
                        const next = model.get("selected-task-ids");
                        if (next === was) return;
                        was = next;
                        this.selectedChange.emit(next);
                    }),
                );
            });
        });
        // the first measure, in the change detection that first renders the
        // chart, before its parts (their effects run after this one)
        effect(() => untracked(() => this.keep()));
        let observer: ResizeObserver | undefined;
        afterNextRender(() => {
            this.keep();
            observer = new ResizeObserver(() => this.keep());
            observer.observe(this.probe().nativeElement);
        });
        inject(DestroyRef).onDestroy(() => observer?.disconnect());
    }

    /** the row height this part wrote: the document's from then on, still ours */
    private written: number | undefined;

    /** The model's row height kept on nine steps of the spacing scale. */
    private keep(): void {
        // its layout size: a transform above the chart never skews it
        const probe = this.probe().nativeElement;
        // the first measure runs before the template's bindings: its class now
        if (!probe.className) probe.className = this.probeClass;
        const size = probe.offsetWidth;
        if (size <= 0) return;
        const height = Math.round((size / 10) * 9);
        const model = this.root.model();
        const given = model.state.settings.rowHeight;
        if (given !== undefined && given !== this.written) return;
        this.written = height;
        if (model.get("row-height") === height) return;
        model.run("settings.set", { settings: { rowHeight: height } });
    }
}

// ─── Scale ──────────────────────────────────────────────────────────────────

/**
 * Scale — the scale header (sticky at the block start, the package's): an
 * `<ng-template ganttScaleItem let-index="index">` inside renders a
 * ScaleRow per scale row, top first.
 */
@Directive({
    selector: "[fuiGanttScale]",
    hostDirectives: [GanttScalePrimitive],
    host: { "data-slot": "gantt-scale", "[class]": "classes()" },
})
export class GanttScale {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn(timeline.scale(), this.userClass()),
    );
}

/**
 * ScaleRow — a scale row (`[index]`, the template's): an `<ng-template
 * ganttScaleRowItem let-cell>` inside renders a ScaleCell per visible cell.
 * The list's header goes first: a ListHeader per column in the top row, a
 * ListSpacer in the others (./layout.ts).
 */
@Directive({
    selector: "[fuiGanttScaleRow]",
    hostDirectives: [
        { directive: GanttScaleRowPrimitive, inputs: ["ganttScaleRow: index"] },
    ],
    host: { "data-slot": "gantt-scale-row", "[class]": "classes()" },
})
export class GanttScaleRow {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn(timeline.scaleRow(), this.userClass()),
    );
}

/**
 * ScaleCell — a cell of a scale row (`[cell]`, the template's), over its
 * span of the axis; its label is the app's (`cell.parts`, the `Intl`
 * parts).
 */
@Directive({
    selector: "[fuiGanttScaleCell]",
    hostDirectives: [
        {
            directive: GanttScaleCellPrimitive,
            inputs: ["ganttScaleCell: cell"],
        },
    ],
    host: { "data-slot": "gantt-scale-cell", "[class]": "classes()" },
})
export class GanttScaleCell {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn(timeline.scaleCell(), this.userClass()),
    );
}

// ─── Rows ───────────────────────────────────────────────────────────────────

/**
 * Rows — the rows' layer: an `<ng-template ganttRowsItem let-task>` inside
 * renders a Row per visible row.
 */
@Directive({
    selector: "[fuiGanttRows]",
    hostDirectives: [GanttRowsPrimitive],
    host: { "data-slot": "gantt-rows", "[class]": "classes()" },
})
export class GanttRows {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() => cn(this.userClass()));
}

/** Row — a task's row: its Cells, then its TimelineCell. */
@Directive({
    selector: "[fuiGanttRow]",
    hostDirectives: [GanttRowPrimitive],
    host: { "data-slot": "gantt-row", "[class]": "classes()" },
})
export class GanttRow {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn(timeline.row(), this.userClass()),
    );
}

// The name column's classes, and any other column's.
const NAME_CELL = cn(timeline.cell(), timeline.nameCell());
const CELL = timeline.cell();

/**
 * Cell — a cell of the task list (sticky at the inline start, the
 * package's). The first (`column` 0, the default) is the name: as wide as
 * `--gantt-name`, indented by its row's level, with a Toggle and the
 * task's name (a TaskName) inside. Each column after it (`[column]="1"`, …;
 * tell the Root `columns`) is `--gantt-column` wide and sticks after the
 * ones before it.
 */
@Directive({
    selector: "[fuiGanttCell]",
    hostDirectives: [
        { directive: GanttCellPrimitive, inputs: ["ganttCell: column"] },
    ],
    host: {
        "data-slot": "gantt-cell",
        "[class]": "classes()",
        "[style.--gantt-level]": "level()",
        "[style.inset-inline-start]": "offset()",
    },
})
export class GanttCell {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    private readonly cell = inject(GanttCellPrimitive);
    protected readonly classes = computed(() =>
        cn(this.cell.ganttCell() === 0 ? NAME_CELL : CELL, this.userClass()),
    );
    // the name's indentation reads the row's level
    protected readonly level = computed(() =>
        this.cell.ganttCell() === 0 ? this.cell.state().level : null,
    );
    protected readonly offset = computed(() => {
        const column = this.cell.ganttCell();
        return column === 0
            ? "0px"
            : `calc(var(--gantt-name) + ${column - 1} * var(--gantt-column))`;
    });
}

/**
 * Toggle — a summary's toggle (by pointer; the keyboard expands from the
 * row's cells): a chevron unless given content, invisible on a row that
 * cannot expand.
 */
@Component({
    selector: "[fuiGanttToggle]",
    imports: [LucideChevronRight],
    hostDirectives: [GanttTogglePrimitive],
    host: { "data-slot": "gantt-toggle", "[class]": "classes()" },
    template: `<ng-content><svg lucideChevronRight aria-hidden="true" [class]="icon"></svg></ng-content>`,
})
export class GanttToggle {
    protected readonly icon = iconSize.buttonSm;
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn(timeline.toggle(), this.userClass()),
    );
}

/**
 * TimelineCell — the row's timeline cell (as wide as the time axis, the
 * package's): put the Bar inside (and a Baseline). Name it
 * (`[attr.aria-label]`, the task's name).
 */
@Directive({
    selector: "[fuiGanttTimelineCell]",
    hostDirectives: [GanttTimelineCellPrimitive],
    host: { "data-slot": "gantt-timeline-cell", "[class]": "classes()" },
})
export class GanttTimelineCell {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn(timeline.timelineCell(), this.userClass()),
    );
}

// ─── Bars ───────────────────────────────────────────────────────────────────

/**
 * Bar — a task's bar (nothing for a task without dates): an `accent` bar, a
 * summary's darker and thinner, a milestone's a diamond. On the critical
 * path (`criticalPath()`) or refused, `palette-danger`. Put a Progress and
 * the features' handles inside; a palette class from `class` (a value, or
 * a function of the bar's state) colours one task's bar.
 */
@Component({
    selector: "[fuiGanttBar]",
    imports: [GanttBarPrimitive],
    host: { class: "contents" },
    template: `<div *ganttBar="let bar" data-slot="gantt-bar" [class]="classes()(bar)"><ng-content /></div>`,
})
export class GanttBar {
    readonly userClass = input<ClassName<BarState>>("", { alias: "class" });
    protected readonly classes = computed(() =>
        withStateClass(
            (state: BarState) =>
                cn(
                    timeline.bar(),
                    (state.critical || state.refused) && timeline.danger(),
                ),
            this.userClass(),
        ),
    );
}

/**
 * Progress — a bar's progress, from its start, in `accent`. Put the
 * ProgressHandle inside: it sits at the progress's end.
 */
@Directive({
    selector: "[fuiGanttProgress]",
    hostDirectives: [GanttProgressPrimitive],
    host: { "data-slot": "gantt-progress", "[class]": "classes()" },
})
export class GanttProgress {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn(timeline.progress(), this.userClass()),
    );
}

// ─── Links ──────────────────────────────────────────────────────────────────

// The arrow's box (eight units square, its tip at 7, 4).
const ARROW_BOX = [0, 0, 8, 8].join(" ");

/** Each Links layer's arrow marker gets its own id. */
let markers = 0;

/**
 * Links — the links' layer, on the consumer's `<svg>` (the package places
 * it): an `<ng-template ganttLinksItem let-linkId>` inside renders a Link
 * per visible link. It holds the arrow its links end in (a marker filled
 * with each link's own stroke, its id unique, given to the Links inside).
 */
@Component({
    selector: "[fuiGanttLinks]",
    hostDirectives: [GanttLinksPrimitive],
    host: { "data-slot": "gantt-links", "[class]": "classes()" },
    template: `<svg:defs><svg:marker [attr.id]="marker" [attr.viewBox]="box" refX="7" refY="4" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><svg:path d="M0,0L8,4L0,8Z" fill="context-stroke" /></svg:marker></svg:defs><ng-content />`,
})
export class GanttLinks {
    /** the id of the arrow its links end in */
    readonly marker = `gantt-arrow-${++markers}`;
    protected readonly box = ARROW_BOX;
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn(timeline.links(), this.userClass()),
    );
}

/**
 * Link — a link's path (`[linkId]`, the template's), on the consumer's
 * `<svg:g>` in the Links' template: `line`, `ring` when selected,
 * `palette-danger` on the critical path, ending in the layer's arrow
 * (unless given `markerEnd`). `selected` marks the link the app picked
 * (React's `data-selected` on the part): the Link styles it.
 */
@Component({
    selector: "[fuiGanttLink]",
    imports: [GanttLinkPrimitive],
    template: `<svg:path *ganttLink="linkId(); let link" data-slot="gantt-link" [class]="classes()(link)" [attr.marker-end]="end()" [attr.data-selected]="selected() ? '' : null" />`,
})
export class GanttLink {
    /** the link's id (`let-linkId` of `ganttLinksItem`) */
    readonly linkId = input.required<string>();
    /** the arrow it ends in (default the Links layer's) */
    readonly markerEnd = input<string | undefined>(undefined);
    /** the link the app picked (`data-selected`) */
    readonly selected = input(false, { transform: booleanAttribute });
    readonly userClass = input<ClassName<LinkState>>("", { alias: "class" });
    private readonly marker = inject(GanttLinks, { optional: true })?.marker;
    protected readonly end = computed(
        () => this.markerEnd() ?? (this.marker && `url(#${this.marker})`),
    );
    protected readonly classes = computed(() =>
        withStateClass(
            (state: LinkState) =>
                cn(timeline.link(), state.critical && timeline.danger()),
            this.userClass(),
        ),
    );
}

export type { ClassName, ClassValue };
export { withClass, withStateClass };
