<script lang="ts">
import {
    type AsProp,
    type CellSlots,
    type CellState,
    Gantt as GanttPrimitive,
} from "@fragiola/gantt-vue";
import {
    defineComponent,
    h,
    type HTMLAttributes,
    type PropType,
    type SlotsType,
    type StyleValue,
} from "vue";
import { timeline } from "#/families/timeline";
import { cn } from "#/lib/cn";
import GanttPart from "./gantt-part.vue";
import { withClass } from "./parts";

// The name column's classes, and any other column's.
const NAME_CELL = cn(timeline.cell(), timeline.nameCell());
const CELL = timeline.cell();

// Cell — a cell of the task list (sticky at the inline start, the
// package's). The first (`column` 0, the default) is the name: as wide as
// `--gantt-name`, indented by its row's level (read from its state, so it
// renders through the primitive's `#render` slot), with a Toggle and the
// task's name (a TaskName) inside. Each column after it (`:column="1"`, …;
// tell the Root `columns`) is `--gantt-column` wide and sticks after the
// ones before it.
export default defineComponent({
    name: "GanttCell",
    inheritAttrs: false,
    props: {
        column: { type: Number, required: false, default: 0 },
        class: {
            type: [String, Array, Object] as PropType<HTMLAttributes["class"]>,
            required: false,
        },
        style: {
            type: [String, Array, Object] as PropType<StyleValue>,
            required: false,
        },
        as: { type: [String, Object, Function] as PropType<AsProp>, required: false },
    },
    slots: Object as SlotsType<CellSlots>,
    setup(props, { attrs, slots }) {
        return () => {
            const column = props.column;
            const given = props.style;
            const offset = {
                insetInlineStart: `calc(var(--gantt-name) + ${column - 1} * var(--gantt-column))`,
            };
            // the name's indentation reads the row's level, from the state
            const style =
                column === 0
                    ? (state: CellState): StyleValue => [{ "--gantt-level": state.level }, given]
                    : [offset, given];
            return h(
                GanttPart,
                {
                    "data-slot": "gantt-cell",
                    ...attrs,
                    primitive: GanttPrimitive.Cell,
                    tag: "div",
                    as: props.as,
                    column,
                    classes: withClass(column === 0 ? NAME_CELL : CELL, props.class),
                    styles: style,
                },
                slots,
            );
        };
    },
});
</script>
