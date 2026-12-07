<script setup lang="ts">
import { useCalendar, useCalendarView, type ViewType } from "@fragiola/calendar-vue";
import { computed } from "vue";
import { SegmentedControl } from "#/ui/segmented-control";
import type { ViewOption } from "./controls";

// ViewSwitch — the views, as the registry's Segmented Control: a radio
// group whose checked segment is the view shown, and whose change runs
// `view.set`. Month, Week, Day and List unless given `views`. "View" unless
// named. Every other attribute falls through to SegmentedControl.Root.
const props = defineProps<{
    /** the views offered, in order (default Month, Week, Day, List) */
    views?: readonly ViewOption[] | undefined;
}>();

const DEFAULT_VIEWS: readonly ViewOption[] = [
    { view: "month", label: "Month" },
    { view: "week", label: "Week" },
    { view: "day", label: "Day" },
    { view: "list", label: "List" },
];

// A view option's key: its type, and a `days` view's count.
function keyOf(option: { view: ViewType; days?: number | undefined }) {
    return option.view === "days" ? `days-${option.days ?? 0}` : option.view;
}

const { model } = useCalendar();
const shown = useCalendarView();
const views = computed(() => props.views ?? DEFAULT_VIEWS);
const value = computed(() =>
    keyOf({ view: shown.value.type, days: shown.value.days }),
);

function change(value: unknown) {
    const option = views.value.find((one) => keyOf(one) === value);
    if (!option) return;
    model.run("view.set", {
        type: option.view,
        ...(option.days === undefined ? {} : { days: option.days }),
    });
}
</script>

<template>
    <SegmentedControl.Root aria-label="View" :value="value" @update:value="change">
        <SegmentedControl.Item v-for="option in views" :key="keyOf(option)" :value="keyOf(option)">{{ option.label }}</SegmentedControl.Item>
    </SegmentedControl.Root>
</template>
