<script setup lang="ts">
import { useId } from "vue";
import { Text } from "#/atoms/text";
import { CALENDARS, type PlainDate } from "#/blocks/scheduling-02/data";
import { Calendar } from "#/ui/calendar";
import { Checkbox } from "#/ui/checkbox";
import { Field } from "#/ui/field";
import { Kbd } from "#/ui/kbd";

// The side panel: what the block puts on top (the New event button, wide),
// a month that moves the main view to the date picked (and follows it),
// the team's calendars, each a check box in its own palette that shows or
// hides its events, and how to move events from the keyboard. Narrow, the
// same panel is the Calendars drawer's body.
defineProps<{
    date: PlainDate;
    visible: Record<string, boolean>;
}>();

const emit = defineEmits<{
    "date-change": [date: PlainDate];
    "visible-change": [calendarId: string, visible: boolean];
}>();

const id = useId();

function pick(next: PlainDate | null) {
    if (next) emit("date-change", next);
}
</script>

<template>
    <div class="flex flex-col gap-6">
        <slot />
        <Calendar.Template.Simple
            aria-label="Go to date"
            :first-day-of-week="1"
            class="self-center"
            :value="date"
            @update:value="pick"
        />
        <section :aria-labelledby="`${id}-calendars`" class="flex flex-col gap-3">
            <Text.Heading as="h2" :id="`${id}-calendars`" class="text-sm font-medium">Team calendars</Text.Heading>
            <ul class="flex flex-col gap-2.5">
                <li v-for="calendar in CALENDARS" :key="calendar.id">
                    <Field.ChoiceRoot>
                        <Checkbox.Root
                            :id="`${id}-${calendar.id}`"
                            :class="calendar.palette"
                            :checked="visible[calendar.id] ?? true"
                            @update:checked="(checked: boolean) => emit('visible-change', calendar.id, checked)"
                        >
                            <Checkbox.Indicator />
                        </Checkbox.Root>
                        <Field.Label :for="`${id}-${calendar.id}`">{{ calendar.title }}</Field.Label>
                    </Field.ChoiceRoot>
                </li>
            </ul>
        </section>
        <p class="text-xs text-palette-accent/85">
            On an event, <Kbd>Space</Kbd> grabs it, the arrows move it, <Kbd>Shift</Kbd> and the arrows resize it
            and <Kbd>Enter</Kbd> drops it.
        </p>
    </div>
</template>
