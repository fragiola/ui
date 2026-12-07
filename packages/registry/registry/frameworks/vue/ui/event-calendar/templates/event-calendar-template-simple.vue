<script setup lang="ts" generic="T extends CalendarTypes = AnyTypes">
import type {
    AnyTypes,
    CalendarEventJson,
    CalendarSettingsJson,
    CalendarTypes,
} from "@fragiola/calendar-vue";
import { dragAndDrop } from "@fragiola/calendar-vue/drag-and-drop";
import { nowIndicator } from "@fragiola/calendar-vue/now-indicator";
import { resize } from "@fragiola/calendar-vue/resize";
import { selection } from "@fragiola/calendar-vue/selection";
import { computed } from "vue";
import { ButtonGroup } from "#/ui/button-group";
import { Next, Previous, Title, Today, Toolbar, type ViewOption, ViewSwitch } from "../controls";
import { Root } from "../parts";
import EventCalendarTemplateView from "./event-calendar-template-view.vue";

// EventCalendar.Template.Simple — a whole event calendar in one line, from
// its events, in Vue (React's: ui/event-calendar/templates/simple.tsx):
//
//   const EVENTS = [
//       { id: "standup", title: "Stand-up", allDay: false,
//         start: "2026-12-07T09:00:00-03:00", end: "2026-12-07T09:15:00-03:00" },
//       { id: "offsite", title: "Offsite", allDay: true,
//         start: "2026-12-10", end: "2026-12-12" },
//   ];
//   <EventCalendar.Template.Simple :default-events="EVENTS" default-view="week" />
//
// The toolbar (the view's title, Today, Previous and Next, the view switch)
// above the view shown: a month (the weekdays, each day's number and its
// events, "+N more" opening the day's hidden events), a week or a day (the
// days' headers, the all-day row, the slot rows with their hours and the
// timed events over them, the current time, opened at 08:00) or a list
// (each day's heading and its events). Every event shows its title, a timed
// one its time too, and can be moved and resized; a range of days or slots
// can be selected. Its features: selection, drag and drop, resize and the
// now indicator. It is assembled from the `EventCalendar.*` parts and
// nothing else: a calendar that outgrows it (an event's palette per
// calendar, an editor, week numbers, events from a server) copies this file
// (and its view, ./event-calendar-template-view.vue) and edits the parts.
// Other templates are examples to copy, never registry code.
//
// The model: the Root makes it from `default-events`, `default-view` and
// `default-date`, read once at mount — or `v-model:events`, `v-model:view`
// and `v-model:date`, `settings` (a day shows two events and "+N more":
// `dayMaxEvents: 2` unless given), the engine's events (`@event-click`,
// `@select`, `@event-drop`, …) and every other Root prop fall through to
// the Root. `views` picks the view switch's views.
//
// The template rules (the same as Input.Template.Simple):
// 1. No style of its own — no class, no tv(), nothing beyond the parts.
// 2. No appearance props: an event's palette is the parts' `#render` slot,
//    in a copy of this file.
// 3. One `class`, on the Root (it falls through); the props stay flat and
//    few.
const props = defineProps<{
    defaultEvents?: readonly CalendarEventJson<T>[];
    settings?: CalendarSettingsJson;
    /** the views the switch offers, in order (default Month, Week, Day, List) */
    views?: readonly ViewOption[] | undefined;
}>();

const FEATURES = [
    selection(),
    dragAndDrop(),
    resize(),
    nowIndicator(),
] as const;

const withLimit = computed(() => ({ dayMaxEvents: 2, ...props.settings }));
</script>

<template>
    <Root :features="FEATURES" :default-events="props.defaultEvents" :settings="withLimit">
        <Toolbar>
            <Title />
            <Today />
            <ButtonGroup.Root>
                <Previous />
                <Next />
            </ButtonGroup.Root>
            <ViewSwitch :views="props.views" />
        </Toolbar>
        <EventCalendarTemplateView />
    </Root>
</template>
