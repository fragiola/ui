<script setup lang="ts">
import { CalendarView as CalendarViewPrimitive } from "@fragiola/primitives-vue/calendar-view";
import { Calendar, calendarParts } from "#/ui/calendar";
import { MonthCalendar } from "#/ui/month-calendar";
import { YearCalendar } from "#/ui/year-calendar";
import Trigger from "./calendar-view-trigger.vue";

// Template.Simple — the three views: the day grid with the page buttons, the
// month calendar, the year calendar, each headed by the Trigger. The view's
// state (`v-model:view`, `default-view`) falls through to the Root; the
// default slot gets it too, after the view.
</script>

<template>
    <CalendarViewPrimitive.Root v-slot="state">
        <calendarParts.Month v-if="state.view === 'day'">
            <calendarParts.Header>
                <Calendar.PrevButton />
                <Trigger>
                    <Calendar.Heading as="span" />
                </Trigger>
                <Calendar.NextButton />
            </calendarParts.Header>
            <Calendar.Grid />
        </calendarParts.Month>
        <MonthCalendar.Root v-else-if="state.view === 'month'">
            <calendarParts.Month>
                <calendarParts.Header>
                    <MonthCalendar.PrevButton />
                    <Trigger>
                        <MonthCalendar.Heading as="span" />
                    </Trigger>
                    <MonthCalendar.NextButton />
                </calendarParts.Header>
                <MonthCalendar.Grid />
            </calendarParts.Month>
        </MonthCalendar.Root>
        <YearCalendar.Root v-else>
            <calendarParts.Month>
                <calendarParts.Header>
                    <YearCalendar.PrevButton />
                    <Trigger>
                        <YearCalendar.Heading as="span" />
                    </Trigger>
                    <YearCalendar.NextButton />
                </calendarParts.Header>
                <YearCalendar.Grid />
            </calendarParts.Month>
        </YearCalendar.Root>
        <slot v-bind="state" />
    </CalendarViewPrimitive.Root>
</template>
