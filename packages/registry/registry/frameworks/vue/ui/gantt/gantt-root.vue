<script lang="ts">
import {
    type AsProp,
    Gantt as GanttPrimitive,
    type RootSlots,
    type RootState,
    useGantt,
} from "@fragiola/gantt-vue";
import {
    defineComponent,
    h,
    type HTMLAttributes,
    onBeforeUnmount,
    onMounted,
    type PropType,
    ref,
    type SlotsType,
    type StyleValue,
} from "vue";
import { timeline } from "#/families/timeline";
import GanttPart from "./gantt-part.vue";
import { withClass } from "./parts";

// The spacing scale in pixels, measured from a probe ten steps square, and
// the model's row height kept on nine of them (36px at the default density),
// so the density axis reaches the engine: it places and virtualizes the rows
// at the model's `rowHeight`, in pixels. Only while the document leaves the
// row height to the chart: a `rowHeight` the document sets (or one the app
// runs) is the app's, and stays. Inside the Root, so it reads the model the
// Root was given or made.
//
// The package memoises a link's path on its two bars, not on the row
// height (a package limit, React's ui/gantt/parts.tsx says more). So the
// Root's children wait for the first measure, which runs once the probe is
// mounted, before the first paint: the links are drawn at the density's
// height.
const Density = defineComponent({
    name: "GanttDensity",
    props: { onMeasured: { type: Function as PropType<() => void>, required: true } },
    setup(props) {
        const { model } = useGantt();
        const probe = ref<HTMLSpanElement | null>(null);
        // the row height this part wrote: the document's from then on, still ours
        let written: number | undefined;
        let observer: ResizeObserver | undefined;
        onMounted(() => {
            const element = probe.value;
            if (!element) return;
            const keep = () => {
                // its layout size: a transform above the chart never skews it
                const size = element.offsetWidth;
                if (size <= 0) return;
                const height = Math.round((size / 10) * 9);
                const given = model.state.settings.rowHeight;
                if (given !== undefined && given !== written) return;
                written = height;
                if (model.get("row-height") === height) return;
                model.run("settings.set", { settings: { rowHeight: height } });
            };
            keep();
            props.onMeasured();
            observer = new ResizeObserver(keep);
            observer.observe(element);
        });
        onBeforeUnmount(() => observer?.disconnect());
        return () => h("span", { "aria-hidden": "true", ref: probe, class: timeline.probe() });
    },
});

// Root — the chart: owns the model (unless given) and the engine, and is the
// treegrid and its one scroll container — a panel with a default height
// until the app gives one. Put a Scale, the Rows and the Links inside (and
// the features' DragPreview, LinkPreview and DropIndicator). The list's
// widths are the family's (`--gantt-name`, `--gantt-column`); a class of the
// app's (`[--gantt-name:--spacing(64)]`) changes them. Name it with
// `aria-label`: the package sets no names. `model`, `default-document`,
// `features`, `v-model:selected`, `gantt-ref`, `@task-click`,
// `@link-click`, `@announce` and the rest fall through to the primitive.
export default defineComponent({
    name: "GanttRoot",
    inheritAttrs: false,
    props: {
        columns: { type: Number, required: false },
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
    slots: Object as SlotsType<RootSlots>,
    setup(props, { attrs, slots }) {
        const measured = ref(false);
        const onMeasured = () => {
            measured.value = true;
        };
        const content = (state: RootState) => [
            h(Density, { onMeasured }),
            measured.value ? slots.default?.(state) : null,
        ];
        return () => {
            const own = { "--gantt-columns": props.columns ?? 1 };
            return h(
                GanttPart,
                {
                    "data-slot": "gantt",
                    ...attrs,
                    primitive: GanttPrimitive.Root,
                    tag: "div",
                    as: props.as,
                    columns: props.columns,
                    classes: withClass(timeline.root(), props.class),
                    styles: [own, props.style],
                },
                { ...slots, default: content },
            );
        };
    },
});
</script>
