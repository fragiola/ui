<script lang="ts">
import {
    type AsProp,
    type BarSlots,
    type BarState,
    Gantt as GanttPrimitive,
} from "@fragiola/gantt-vue";
import { defineComponent, h, type HTMLAttributes, type PropType, type SlotsType } from "vue";
import { timeline } from "#/families/timeline";
import { cn } from "#/lib/cn";
import GanttPart from "./gantt-part.vue";
import { withStateClass } from "./parts";

// Bar — a task's bar (nothing for a task without dates): an `accent` bar, a
// summary's darker and thinner, a milestone's a diamond. On the critical
// path (`criticalPath()`) or refused, `palette-danger`: its class reads the
// state, so it renders through the primitive's `#render` slot. Put a
// Progress and the features' handles inside; a palette class in `class`
// colours one task's bar (`paletteOf(task)`, from the Rows' task).
export default defineComponent({
    name: "GanttBar",
    inheritAttrs: false,
    props: {
        class: {
            type: [String, Array, Object] as PropType<HTMLAttributes["class"]>,
            required: false,
        },
        as: { type: [String, Object, Function] as PropType<AsProp>, required: false },
    },
    slots: Object as SlotsType<BarSlots>,
    setup(props, { attrs, slots }) {
        return () =>
            h(
                GanttPart,
                {
                    "data-slot": "gantt-bar",
                    ...attrs,
                    primitive: GanttPrimitive.Bar,
                    tag: "div",
                    as: props.as,
                    classes: withStateClass(
                        (state: BarState) =>
                            cn(
                                timeline.bar(),
                                (state.critical || state.refused) && timeline.danger(),
                            ),
                        props.class,
                    ),
                },
                slots,
            );
    },
});
</script>
