<script setup lang="ts" generic="T extends CalendarTypes = AnyTypes, F extends CalendarFeatures = readonly []">
import {
    type AnyTypes,
    type CalendarEventJson,
    type CalendarFeatures,
    type CalendarModel,
    Calendar as CalendarPrimitive,
    type CalendarTypes,
} from "@fragiola/calendar-vue";
import type { HTMLAttributes } from "vue";
import { schedule } from "#/families/schedule";
import { cn } from "#/lib/cn";

// Root — the calendar: owns the model (unless given) and the engine, and
// fills the box it is given (a default height until the app gives one). Put
// the toolbar and the view's grid inside. The props typed by the registry
// and the features (`model`, `features`, `default-events`) are declared, so
// the generic types follow them; every other prop (`settings`,
// `default-view`, `v-model:events`, `v-model:view`, `v-model:date`,
// `calendar-ref`, `week-number-column`, …) and the engine's events
// (`@select`, `@event-drop`, `@external-drop`, …) fall through to the
// package's Root.
const props = defineProps<{
    model?: CalendarModel<T, F>;
    features?: F;
    defaultEvents?: readonly CalendarEventJson<T>[];
    class?: HTMLAttributes["class"];
}>();
</script>

<template>
    <CalendarPrimitive.Root
        data-slot="event-calendar"
        :model="props.model as CalendarModel<AnyTypes, CalendarFeatures> | undefined"
        :features="props.features"
        :default-events="props.defaultEvents as readonly CalendarEventJson[] | undefined"
        :class="cn(schedule.root(), props.class)"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </CalendarPrimitive.Root>
</template>
