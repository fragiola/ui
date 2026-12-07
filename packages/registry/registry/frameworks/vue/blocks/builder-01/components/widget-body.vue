<script setup lang="ts">
import { computed, useId } from "vue";
import { Badge } from "#/atoms/badge";
import { METRICS, NOTE, TASKS, WEEK, type WidgetKind } from "#/blocks/builder-01/data";
import { Checkbox } from "#/ui/checkbox";
import { Field } from "#/ui/field";

// What a widget shows, by its kind. `index` is the widget's number among
// its kind (`metric-2` is the second metric), so two metrics show two
// numbers. Each body fills its card's content and scrolls inside it when
// the card is resized smaller than it.
const props = defineProps<{ kind: WidgetKind; index: number }>();

const id = useId();

const metric = computed(() => METRICS[(props.index - 1) % METRICS.length] ?? METRICS[0]);
const down = computed(() => metric.value?.change.startsWith("−") ?? false);

// The week as a line, with the days under it. The line is decoration: the
// numbers are in the list a screen reader reads instead.
const max = Math.max(...WEEK.map((d) => d.value));
const step = 100 / (WEEK.length - 1);
const points = WEEK.map((d, i) => `${i * step},${40 - (d.value / max) * 36}`).join(" ");
const caption = WEEK.map((d) => `${d.day} ${d.value}`).join(", ");
</script>

<template>
    <template v-if="props.kind === 'metric'">
        <div v-if="metric" class="flex flex-col gap-1">
            <span class="text-sm text-palette-accent/85">{{ metric.label }}</span>
            <div class="flex flex-wrap items-baseline gap-2">
                <span class="text-2xl font-semibold tabular-nums">{{ metric.value }}</span>
                <Badge :class="down ? 'palette-danger' : 'palette-green'">{{ metric.change }}</Badge>
            </div>
        </div>
    </template>
    <figure v-else-if="props.kind === 'chart'" class="flex size-full min-h-16 flex-col gap-2">
        <svg
            viewBox="0 0 100 40"
            preserveAspectRatio="none"
            aria-hidden="true"
            class="min-h-12 w-full flex-1 fill-none stroke-palette-ring stroke-2"
        >
            <polyline vector-effect="non-scaling-stroke" :points="points" />
        </svg>
        <figcaption class="sr-only">Revenue this week, in thousands: {{ caption }}.</figcaption>
        <div aria-hidden="true" class="flex justify-between text-xs text-palette-accent/85">
            <span v-for="d in WEEK" :key="d.day">{{ d.day }}</span>
        </div>
    </figure>
    <ul v-else-if="props.kind === 'tasks'" class="flex flex-col gap-2">
        <li v-for="(task, i) in TASKS" :key="task">
            <Field.ChoiceRoot>
                <Checkbox.Root :id="`${id}-${i}`">
                    <Checkbox.Indicator />
                </Checkbox.Root>
                <Field.Label :for="`${id}-${i}`">{{ task }}</Field.Label>
            </Field.ChoiceRoot>
        </li>
    </ul>
    <p v-else class="text-sm text-palette-accent/85">{{ NOTE }}</p>
</template>
