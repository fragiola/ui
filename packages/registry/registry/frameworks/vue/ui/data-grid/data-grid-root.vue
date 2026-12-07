<script setup lang="ts">
import {
    type DataGridFeatures,
    DataGrid as DataGridPrimitive,
    type RowHeight,
} from "@fragiola/data-grid-vue";
import {
    type Component,
    computed,
    type HTMLAttributes,
    onBeforeUnmount,
    onMounted,
    shallowRef,
    useTemplateRef,
} from "vue";
import { sheet } from "#/families/sheet";
import { cn } from "#/lib/cn";

// The grid's root (React's: Root in ui/data-grid/parts.tsx): the scroll
// container, and the frame (`line` border, `rounded-lg`, the palette in
// scope's `base`). Give it a size (a height, or a flex parent): the grid
// inside is as large as the dataset.
//
// Density: unless given, the rows' heights are the engine's settings, from
// the spacing scale — a row nine steps (36px at the default density), a
// header row ten (40px), or seventeen with filtering() installed (a name
// above a filter). Virtualization stays exact at any density: the engine
// is told the height, never left to CSS. A function or "auto" `rowHeight`
// is the consumer's, as given.
//
// Every other prop of the package's Root (columns, rows, rowKey, gridRef,
// the features' props and events, `as`) falls through to it. `class` is a
// value: the Vue package has no function form (style a state with its
// `data-*` attributes).
defineOptions({ inheritAttrs: false });

// The package's Root, its props untyped: the data and the features' props
// are the consumer's attributes, handed on as they are.
const RootPrimitive = DataGridPrimitive.Root as unknown as Component;

const props = defineProps<{
    features?: DataGridFeatures | undefined;
    rowHeight?: RowHeight | undefined;
    headerRowHeight?: number | undefined;
    class?: HTMLAttributes["class"];
}>();

const probe = useTemplateRef<HTMLSpanElement>("probe");
const primitive = useTemplateRef<{ $el: unknown }>("primitive");

// The spacing scale in pixels, from a probe ten steps square: what the
// rows' heights are counted in. 4 (Tailwind's 0.25rem at 16px) until it is
// measured, before the first paint.
const step = shallowRef(4);

type Overflow = { start: boolean; end: boolean };

// Whether the frame hides content past its start or its end edge (scrolled
// sideways, or columns wider than it): what the pinned edges' shadow reads.
// `scrollLeft` is negative right to left; its size is what counts.
const overflow = shallowRef<Overflow>({ start: false, end: false });

// The root element: the primitive's, or, drawn through a `#render` slot
// (whose component root is a fragment), the probe's parent.
function frame(): HTMLElement | null {
    const element = primitive.value?.$el;
    if (element instanceof HTMLElement) return element;
    return probe.value?.parentElement ?? null;
}

function updateOverflow() {
    const element = frame();
    if (!element) return;
    const scrolled = Math.abs(element.scrollLeft);
    const next = {
        start: scrolled > 0.5,
        end: scrolled + element.clientWidth < element.scrollWidth - 0.5,
    };
    const current = overflow.value;
    if (current.start !== next.start || current.end !== next.end) {
        overflow.value = next;
    }
}

const observers: ResizeObserver[] = [];

onMounted(() => {
    const element = probe.value;
    if (element) {
        const measure = () => {
            // its layout size: a transform above the grid never skews it
            const size = element.offsetWidth;
            if (size > 0) step.value = size / 10;
        };
        measure();
        const observer = new ResizeObserver(measure);
        observer.observe(element);
        observers.push(observer);
    }
    const root = frame();
    if (root) {
        updateOverflow();
        // the frame's size, and the grid's (the columns' widths), change it
        const observer = new ResizeObserver(updateOverflow);
        observer.observe(root);
        const grid = root.querySelector(":scope > [data-grid-part=grid]");
        if (grid) observer.observe(grid);
        observers.push(observer);
    }
});

onBeforeUnmount(() => {
    for (const observer of observers) observer.disconnect();
});

const filtering = computed(() =>
    (props.features ?? []).some((feature) => feature.name === "filtering"),
);
</script>

<template>
    <RootPrimitive
        ref="primitive"
        data-slot="data-grid"
        :data-overflow-start="overflow.start ? '' : undefined"
        :data-overflow-end="overflow.end ? '' : undefined"
        @scroll="updateOverflow"
        v-bind="$attrs"
        :features="props.features"
        :row-height="props.rowHeight ?? step * 9"
        :header-row-height="props.headerRowHeight ?? step * (filtering ? 17 : 10)"
        :class="props.class ? cn(sheet.root(), props.class) : sheet.root()"
    >
        <template v-if="$slots.render" #render="scope">
            <slot name="render" v-bind="scope" />
        </template>
        <span ref="probe" aria-hidden="true" :class="sheet.probe()" />
        <slot />
    </RootPrimitive>
</template>
