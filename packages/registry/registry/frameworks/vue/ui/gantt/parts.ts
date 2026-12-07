import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// The Gantt chart's parts, styled, in Vue (React's: ui/gantt/parts.tsx,
// which says what each part adds). The model, the commands, the engine and
// the features come from @fragiola/gantt-vue; appearance comes from the
// `timeline` family. Each part wraps the primitive of the same name and only
// adds its member's classes — `as`, the `#render` slot, the slots, the
// listeners and every other attribute pass through untouched.
//
// React's `className` may be a function of the part's state; Vue
// normalises a `class` binding to a string before a component sees it, so a
// part's `class` is a value, and what a function would read is in the
// slots' scope: a bar's palette per task is `:class="paletteOf(task)"`, with
// the `task` of the Rows' slot (or the `state` of the part's `#render`
// slot). The parts whose own classes read the state (the critical path, a
// refused candidate, the name cell's level) render through the primitive's
// `#render` slot (./gantt-part.vue): withClass and withStateClass make
// those classes, as in React.
//
// The package writes no text, and neither do these parts. The model API
// (createGanttModel, useGanttRef, the features, the composables, the date
// helpers, the types) is not re-exported: it is imported from the package.

/** A class: a value, or a function of a part's state (React's className). */
export type ClassName<State> =
    | HTMLAttributes["class"]
    | ((state: State) => string | undefined);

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

export { default as Bar } from "./gantt-bar.vue";
export { default as Cell } from "./gantt-cell.vue";
export { default as Link } from "./gantt-link.vue";
export { default as Links } from "./gantt-links.vue";
export { default as Progress } from "./gantt-progress.vue";
export { default as Root } from "./gantt-root.vue";
export { default as Row } from "./gantt-row.vue";
export { default as Rows } from "./gantt-rows.vue";
export { default as Scale } from "./gantt-scale.vue";
export { default as ScaleCell } from "./gantt-scale-cell.vue";
export { default as ScaleRow } from "./gantt-scale-row.vue";
export { default as TimelineCell } from "./gantt-timeline-cell.vue";
export { default as Toggle } from "./gantt-toggle.vue";
export { withClass, withStateClass };
