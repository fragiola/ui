"use client";

import {
    type AnyTypes,
    type BarProps,
    type BarState,
    type CellProps,
    type CellState,
    type GanttFeatures,
    Gantt as GanttPrimitive,
    type GanttTypes,
    type LinkProps,
    type LinkState,
    type LinksProps,
    type ProgressProps,
    type RenderedProps,
    type RootProps,
    type RowProps,
    type RowsProps,
    type ScaleCellProps,
    type ScaleProps,
    type ScaleRowProps,
    type TimelineCellProps,
    type ToggleProps,
    useGantt,
} from "@fragiola/gantt-react";
import { ChevronRightIcon } from "lucide-react";
import * as React from "react";
import { iconSize } from "#/atoms/icon";
import { timeline } from "#/families/timeline";
import { cn } from "#/lib/cn";

// The Gantt chart's parts, styled. The model, the commands, the engine (the
// roving focus of the treegrid, the virtualized window, the pointer and
// keyboard gestures, the measuring) and the features (selection, drag,
// linking, zoom, working time, scheduling, the critical path, baselines,
// reorder) come from @fragiola/gantt-react; appearance comes from the
// `timeline` family. Each part wraps the primitive of the same name and only
// adds its member's classes — `render`, `ref`, handlers, the generic types
// and the rest pass through untouched, and `className` (and `style`) stays a
// value or a function of the part's state (a bar's palette, per task:
// `(state) => paletteOf(state.task)`).
//
// The package writes no text, and neither do these parts: a task's name, a
// scale cell's label or a column's header is data the app renders (the
// layer's pieces in ./layout.tsx help). The features' parts are in
// ./features.
//
// The model API (createGanttModel, createGanttRef, the features, the hooks,
// the date helpers, the types) is not re-exported: it is imported from the
// package, the single source for it.

type ClassName<State> =
    | string
    | ((state: State) => string | undefined)
    | undefined;

type Style<State> =
    | React.CSSProperties
    | ((state: State) => React.CSSProperties | undefined)
    | undefined;

// A primitive's className is a string or a function of its state: the
// member's classes go in front of either, and cn lets the consumer's win (a
// palette class the app gives a bar replaces none of the member's). Without
// one, the member's string as it is (a row renders often).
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

// A part's style from its state, under the consumer's (a value or a
// function of the same state).
function withStyle<State>(
    own: (state: State) => React.CSSProperties,
    style: Style<State>,
): (state: State) => React.CSSProperties {
    return (state: State) => ({
        ...own(state),
        ...(typeof style === "function" ? style(state) : style),
    });
}

// ─── Root ───────────────────────────────────────────────────────────────────

// The spacing scale in pixels, measured from a probe ten steps square, and
// the model's row height kept on nine of them (36px at the default density),
// so the density axis reaches the engine: it places and virtualizes the rows
// at the model's `rowHeight`, in pixels. Only while the document leaves the
// row height to the chart: a `rowHeight` the document sets (or one the app
// runs) is the app's, and stays. Inside the Root, so it reads the model the
// Root was given or made.
//
// The package memoises a link's path on its two bars, not on the row
// height: a row height set after the links are drawn leaves them where the
// old rows were until their tasks change (a package limit). So the Root's
// children wait for the first measure, which runs in a layout effect, before
// the first paint: the links are drawn at the density's height. A density
// changed later moves the rows and the bars, not the links already drawn.
function Density({ onMeasured }: { onMeasured: () => void }) {
    const { model } = useGantt();
    const probe = React.useRef<HTMLSpanElement>(null);
    // the row height this part wrote: the document's from then on, still ours
    const written = React.useRef<number | undefined>(undefined);
    React.useLayoutEffect(() => {
        const element = probe.current;
        if (!element) return;
        const keep = () => {
            // its layout size: a transform above the chart never skews it
            const size = element.offsetWidth;
            if (size <= 0) return;
            const height = Math.round((size / 10) * 9);
            const given = model.state.settings.rowHeight;
            if (given !== undefined && given !== written.current) return;
            written.current = height;
            if (model.get("row-height") === height) return;
            model.run("settings.set", { settings: { rowHeight: height } });
        };
        keep();
        onMeasured();
        const observer = new ResizeObserver(keep);
        observer.observe(element);
        return () => observer.disconnect();
    }, [model, onMeasured]);
    return <span aria-hidden="true" ref={probe} className={timeline.probe()} />;
}

// The chart: owns the model (unless given) and the engine, and is the
// treegrid and its one scroll container — a panel with a default height
// until the app gives one. Put a Scale, the Rows and the Links inside (and
// the features' DragPreview, LinkPreview and DropIndicator). The list's
// widths are the family's (`--gantt-name`, `--gantt-column`); a class of the
// app's (`[--gantt-name:--spacing(64)]`) changes them. Name it with
// `aria-label`: the package sets no names.
function Root<
    T extends GanttTypes = AnyTypes,
    const F extends GanttFeatures = readonly [],
>(props: RootProps<T, F>) {
    // The props are spread whole, then the class and the style replaced:
    // a feature's root props are a type mapped over the features, which a
    // rest of the props would lose.
    const columns = props.columns ?? 1;
    const [measured, setMeasured] = React.useState(false);
    const onMeasured = React.useCallback(() => setMeasured(true), []);
    return (
        <GanttPrimitive.Root<T, F>
            data-slot="gantt"
            {...props}
            className={withClass(timeline.root(), props.className)}
            style={withStyle(
                () => ({ "--gantt-columns": columns }) as React.CSSProperties,
                props.style,
            )}
        >
            <Density onMeasured={onMeasured} />
            {measured && props.children}
        </GanttPrimitive.Root>
    );
}

// ─── Scale ──────────────────────────────────────────────────────────────────

// The scale header (sticky at the block start, the package's): `children`
// renders a ScaleRow per scale row, top first.
function Scale({ className, ...props }: ScaleProps) {
    return (
        <GanttPrimitive.Scale
            data-slot="gantt-scale"
            className={withClass(timeline.scale(), className)}
            {...props}
        />
    );
}

// A scale row: `children` renders a ScaleCell per visible cell. The list's
// header goes through `render`, before `props.children`: a ListHeader per
// column in the top row, a ListSpacer in the others (./layout.tsx).
function ScaleRow({ className, ...props }: ScaleRowProps) {
    return (
        <GanttPrimitive.ScaleRow
            data-slot="gantt-scale-row"
            className={withClass(timeline.scaleRow(), className)}
            {...props}
        />
    );
}

// A cell of a scale row, over its span of the axis; its label is the app's
// (`cell.parts`, the `Intl` parts).
function ScaleCell({ className, ...props }: ScaleCellProps) {
    return (
        <GanttPrimitive.ScaleCell
            data-slot="gantt-scale-cell"
            className={withClass(timeline.scaleCell(), className)}
            {...props}
        />
    );
}

// ─── Rows ───────────────────────────────────────────────────────────────────

// The rows' layer: `children` renders a Row per visible row (pass a stable
// function: declared outside the component, or `useCallback`).
function Rows<T extends GanttTypes = AnyTypes>(props: RowsProps<T>) {
    return <GanttPrimitive.Rows<T> data-slot="gantt-rows" {...props} />;
}

// A task's row: its Cells, then its TimelineCell.
function Row<T extends GanttTypes = AnyTypes>({
    className,
    ...props
}: RowProps<T>) {
    return (
        <GanttPrimitive.Row<T>
            data-slot="gantt-row"
            className={withClass(timeline.row(), className)}
            {...props}
        />
    );
}

// The name column's classes, and any other column's.
const NAME_CELL = cn(timeline.cell(), timeline.nameCell());
const CELL = timeline.cell();

// A cell of the task list (sticky at the inline start, the package's). The
// first (`column` 0, the default) is the name: as wide as `--gantt-name`,
// indented by its row's level, with a Toggle and the task's name (a
// TaskName) inside. Each column after it (`column={1}`, …; tell the Root
// `columns`) is `--gantt-column` wide and sticks after the ones before it.
function Cell<T extends GanttTypes = AnyTypes>({
    className,
    style,
    column = 0,
    ...props
}: CellProps<T>) {
    return (
        <GanttPrimitive.Cell<T>
            data-slot="gantt-cell"
            column={column}
            className={withClass(column === 0 ? NAME_CELL : CELL, className)}
            style={withStyle(
                (state: CellState<T>) =>
                    column === 0
                        ? ({
                              "--gantt-level": state.level,
                          } as React.CSSProperties)
                        : {
                              insetInlineStart: `calc(var(--gantt-name) + ${column - 1} * var(--gantt-column))`,
                          },
                style,
            )}
            {...props}
        />
    );
}

// A summary's toggle (by pointer; the keyboard expands from the row's cells):
// a chevron unless given children, invisible on a row that cannot expand.
function Toggle({ className, children, ...props }: ToggleProps) {
    return (
        <GanttPrimitive.Toggle
            data-slot="gantt-toggle"
            className={withClass(timeline.toggle(), className)}
            {...props}
        >
            {children ?? <ChevronRightIcon className={iconSize.buttonSm} />}
        </GanttPrimitive.Toggle>
    );
}

// The row's timeline cell (as wide as the time axis, the package's): put
// the Bar inside (and a Baseline). Name it (`aria-label`, the task's name).
function TimelineCell<T extends GanttTypes = AnyTypes>({
    className,
    ...props
}: TimelineCellProps<T>) {
    return (
        <GanttPrimitive.TimelineCell<T>
            data-slot="gantt-timeline-cell"
            className={withClass(timeline.timelineCell(), className)}
            {...props}
        />
    );
}

// ─── Bars ───────────────────────────────────────────────────────────────────

// A task's bar (nothing for a task without dates): an `accent` bar, a
// summary's darker and thinner, a milestone's a diamond. On the critical
// path (`criticalPath()`) or refused, `palette-danger`. Put a Progress and
// the features' handles inside; a palette class from `className` colours
// one task's bar.
function Bar<T extends GanttTypes = AnyTypes>({
    className,
    ...props
}: BarProps<T>) {
    return (
        <GanttPrimitive.Bar<T>
            data-slot="gantt-bar"
            className={withStateClass(
                (state: BarState<T>) =>
                    cn(
                        timeline.bar(),
                        (state.critical || state.refused) && timeline.danger(),
                    ),
                className,
            )}
            {...props}
        />
    );
}

// A bar's progress, from its start, in `contrast`. Put the ProgressHandle
// inside: it sits at the progress's end.
function Progress({ className, ...props }: ProgressProps) {
    return (
        <GanttPrimitive.Progress
            data-slot="gantt-progress"
            className={withClass(timeline.progress(), className)}
            {...props}
        />
    );
}

// ─── Links ──────────────────────────────────────────────────────────────────

// The arrow marker of a chart's links: one per Links layer, its id unique.
const MarkerContext = React.createContext<string | undefined>(undefined);

// The links' layer (an `svg` the package places): `children` renders a Link
// per visible link. It holds the arrow its links end in (a marker filled
// with each link's own stroke); a `render` of the app's replaces the layer
// and its marker.
function Links({ className, render, ...props }: LinksProps) {
    const marker = `gantt-arrow-${React.useId().replace(/:/g, "")}`;
    return (
        <MarkerContext.Provider value={marker}>
            <GanttPrimitive.Links
                data-slot="gantt-links"
                className={withClass(timeline.links(), className)}
                render={
                    render ??
                    ((layer) => <LinksLayer {...layer} marker={marker} />)
                }
                {...props}
            />
        </MarkerContext.Provider>
    );
}

// The arrow's box (eight units square, its tip at 7, 4).
const ARROW_BOX = [0, 0, 8, 8].join(" ");

// The layer's `svg`, with the arrow in its `defs`.
function LinksLayer({
    marker,
    children,
    ...props
}: RenderedProps<SVGElement> & { marker: string }) {
    return (
        // biome-ignore lint/a11y/noSvgWithoutTitle: the links' layer is aria-hidden (its props)
        <svg {...(props as React.SVGProps<SVGSVGElement>)}>
            <defs>
                <marker
                    id={marker}
                    viewBox={ARROW_BOX}
                    refX="7"
                    refY="4"
                    markerWidth="4"
                    markerHeight="4"
                    orient="auto-start-reverse"
                >
                    <path d="M0,0L8,4L0,8Z" fill="context-stroke" />
                </marker>
            </defs>
            {children}
        </svg>
    );
}

// A link's path: `line`, `ring` when selected, `palette-danger` on the
// critical path, ending in the layer's arrow (unless given `markerEnd`).
function Link({ className, ...props }: LinkProps) {
    const marker = React.useContext(MarkerContext);
    return (
        <GanttPrimitive.Link
            data-slot="gantt-link"
            markerEnd={marker && `url(#${marker})`}
            className={withStateClass(
                (state: LinkState) =>
                    cn(timeline.link(), state.critical && timeline.danger()),
                className,
            )}
            {...props}
        />
    );
}

export {
    Bar,
    Cell,
    Link,
    Links,
    Progress,
    Root,
    Row,
    Rows,
    Scale,
    ScaleCell,
    ScaleRow,
    TimelineCell,
    Toggle,
    withClass,
    withStateClass,
};
