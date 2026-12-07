<script lang="ts">
/** What the dialog edits: a new event, or an occurrence of one. */
export type Editing =
    | { kind: "new" }
    | { kind: "edit"; occurrenceId: string; recurring: boolean };
</script>

<script setup lang="ts">
import { Trash2Icon } from "@lucide/vue";
import { computed, ref, useId, watch } from "vue";
import { Clickable } from "#/atoms/clickable";
import { Input } from "#/atoms/fields";
import { Text } from "#/atoms/text";
import {
    CALENDARS,
    type DraftErrors,
    draftErrors,
    type EventDraft,
    formatDay,
    REPEATS,
} from "#/blocks/scheduling-02/data";
import { DateRangePicker } from "#/ui/date-range-picker";
import { Dialog } from "#/ui/dialog";
import { Field } from "#/ui/field";
import { Form } from "#/ui/form";
import { RangeCalendar } from "#/ui/range-calendar";
import { Select } from "#/ui/select";
import { Switch } from "#/ui/switch";
import { TimeRangeField } from "#/ui/time-range-field";

const CALENDAR_ITEMS = Object.fromEntries(CALENDARS.map((calendar) => [calendar.id, calendar.title]));

const REPEAT_ITEMS = {
    ...Object.fromEntries(REPEATS.map((repeat) => [repeat.id, repeat.label])),
    custom: "Custom rule",
};

// The event dialog: a new event's or an existing one's title, calendar,
// all-day switch, days (a range picker: one day or several), times (a time
// range on the first and the last day, unless all day) and repeat. Saving
// checks the draft (a message under each field, the focus on the first
// problem), then hands it to `onSave` (`@save`, a function prop: its answer
// is read), which may still refuse it with the calendar's own reason
// (`form`). An existing event also has Delete, which hands over to the
// confirmation. Controlled (`v-model:open`): New event, a selected range
// and a click on an event open it with their draft.
const props = defineProps<{
    open: boolean;
    editing: Editing;
    /** the draft it opens with */
    initial: EventDraft;
    /** commits the draft: an error's message when the calendar refuses it */
    onSave: (draft: EventDraft) => string | null;
    /** where the focus goes on close, when not back to what opened it */
    finalFocus?: (() => HTMLElement | null) | undefined;
}>();

const emit = defineEmits<{
    "update:open": [open: boolean];
    delete: [];
}>();

const id = useId();
const draft = ref<EventDraft>(props.initial);
const errors = ref<DraftErrors>({});
// A new draft each time it opens, set before it renders so the first
// frame already shows it.
watch(
    () => [props.open, props.initial] as const,
    ([open, initial]) => {
        if (!open) return;
        draft.value = initial;
        errors.value = {};
    },
    { flush: "sync" },
);

function change(patch: Partial<EventDraft>, cleared: (keyof DraftErrors)[]) {
    draft.value = { ...draft.value, ...patch };
    const next = { ...errors.value };
    for (const key of [...cleared, "form" as const]) delete next[key];
    errors.value = next;
}

function save(event: Event) {
    event.preventDefault();
    const form = event.currentTarget as HTMLFormElement;
    const found = draftErrors(draft.value);
    const refused = Object.keys(found).length ? null : props.onSave(draft.value);
    const next: DraftErrors = refused ? { form: refused } : found;
    errors.value = next;
    const first = (["title", "dates", "times", "form"] as const).find((key) => next[key]);
    if (first) {
        form.querySelector<HTMLElement>(`[data-field="${first}"]`)?.focus();
    }
}

const isNew = computed(() => props.editing.kind === "new");
const recurring = computed(() => props.editing.kind === "edit" && props.editing.recurring);

const sameDay = (dates: NonNullable<EventDraft["dates"]>) =>
    dates.start.year === dates.end.year && dates.start.month === dates.end.month && dates.start.day === dates.end.day;
</script>

<template>
    <Dialog.Root :open="props.open" @update:open="(open: boolean) => emit('update:open', open)">
        <Dialog.Portal>
            <Dialog.Backdrop />
            <Dialog.Content :final-focus="props.finalFocus">
                <Form novalidate class="contents" @submit="save">
                    <Dialog.Header>
                        <Dialog.Title>{{ isNew ? "New event" : "Edit event" }}</Dialog.Title>
                        <Dialog.Description>{{
                            isNew
                                ? "Add an event to one of the team's calendars."
                                : recurring
                                  ? "This event repeats: your changes apply to the whole series."
                                  : "Change the event's details, or delete it."
                        }}</Dialog.Description>
                    </Dialog.Header>
                    <Dialog.Body class="flex flex-col gap-4">
                        <Field.Root :invalid="Boolean(errors.title)">
                            <Field.Label>Title</Field.Label>
                            <Field.Row>
                                <Field.Body>
                                    <Input
                                        name="title"
                                        data-field="title"
                                        autocomplete="off"
                                        placeholder="Add a title"
                                        :value="draft.title"
                                        @update:value="(title: string) => change({ title }, ['title'])"
                                    />
                                </Field.Body>
                            </Field.Row>
                            <Field.Error v-if="errors.title" match>{{ errors.title }}</Field.Error>
                        </Field.Root>
                        <Field.Root>
                            <Field.Label :id="`${id}-calendar`">Calendar</Field.Label>
                            <Select.Root
                                :items="CALENDAR_ITEMS"
                                :value="draft.calendarId"
                                @update:value="(calendarId: unknown) => change({ calendarId: String(calendarId) }, [])"
                            >
                                <Select.Trigger :aria-labelledby="`${id}-calendar`" class="w-full">
                                    <Select.Value />
                                </Select.Trigger>
                                <Select.Content>
                                    <Select.Item v-for="calendar in CALENDARS" :key="calendar.id" :value="calendar.id">
                                        <span
                                            aria-hidden="true"
                                            :class="`${calendar.palette} size-2.5 shrink-0 rounded-full bg-palette-accent`"
                                        />{{ calendar.title }}
                                    </Select.Item>
                                </Select.Content>
                            </Select.Root>
                        </Field.Root>
                        <Field.ChoiceRoot>
                            <Switch.Root
                                :id="`${id}-all-day`"
                                :checked="draft.allDay"
                                @update:checked="(allDay: boolean) => change({ allDay }, ['times'])"
                            >
                                <Switch.Thumb />
                            </Switch.Root>
                            <Field.Label :for="`${id}-all-day`">All day</Field.Label>
                        </Field.ChoiceRoot>
                        <Field.Root :invalid="Boolean(errors.dates)">
                            <Field.Label :id="`${id}-dates`">Days</Field.Label>
                            <DateRangePicker.Root
                                :value="draft.dates"
                                @update:value="(dates: EventDraft['dates']) => change({ dates }, ['dates', 'times'])"
                            >
                                <DateRangePicker.Trigger
                                    :id="`${id}-dates-trigger`"
                                    data-field="dates"
                                    :aria-labelledby="`${id}-dates ${id}-dates-trigger`"
                                >
                                    <template v-if="draft.dates">{{
                                        sameDay(draft.dates)
                                            ? formatDay(draft.dates.start)
                                            : `${formatDay(draft.dates.start)} – ${formatDay(draft.dates.end)}`
                                    }}</template>
                                    <span v-else class="text-palette-accent/85">Pick the days</span>
                                </DateRangePicker.Trigger>
                                <DateRangePicker.Content aria-label="Choose the days">
                                    <RangeCalendar.Template.Simple :first-day-of-week="1" />
                                </DateRangePicker.Content>
                            </DateRangePicker.Root>
                            <Field.Error v-if="errors.dates" match>{{ errors.dates }}</Field.Error>
                        </Field.Root>
                        <Field.Root v-if="!draft.allDay" :invalid="Boolean(errors.times)">
                            <Field.Label :id="`${id}-times`">Time</Field.Label>
                            <Field.Row>
                                <TimeRangeField.Root
                                    :value="draft.times"
                                    @update:value="(times: EventDraft['times']) => change({ times }, ['times'])"
                                >
                                    <TimeRangeField.Input
                                        range="start"
                                        :id="`${id}-starts`"
                                        data-field="times"
                                        aria-label="Starts"
                                        :aria-labelledby="`${id}-times ${id}-starts`"
                                    />
                                    <TimeRangeField.Separator />
                                    <TimeRangeField.Input
                                        range="end"
                                        :id="`${id}-ends`"
                                        aria-label="Ends"
                                        :aria-labelledby="`${id}-times ${id}-ends`"
                                    />
                                </TimeRangeField.Root>
                            </Field.Row>
                            <Field.Error v-if="errors.times" match>{{ errors.times }}</Field.Error>
                        </Field.Root>
                        <Field.Root>
                            <Field.Label :id="`${id}-repeat`">Repeat</Field.Label>
                            <Select.Root
                                :items="REPEAT_ITEMS"
                                :value="draft.repeat"
                                @update:value="
                                    (repeat: unknown) => change({ repeat: String(repeat) as EventDraft['repeat'] }, [])
                                "
                            >
                                <Select.Trigger :aria-labelledby="`${id}-repeat`" class="w-full">
                                    <Select.Value />
                                </Select.Trigger>
                                <Select.Content>
                                    <Select.Item v-for="repeat in REPEATS" :key="repeat.id" :value="repeat.id">{{
                                        repeat.label
                                    }}</Select.Item>
                                    <Select.Item v-if="draft.rule && draft.repeat === 'custom'" value="custom"
                                        >Custom rule</Select.Item
                                    >
                                </Select.Content>
                            </Select.Root>
                        </Field.Root>
                        <Text.Error v-if="errors.form" data-field="form" :tabindex="-1" class="outline-none">{{
                            errors.form
                        }}</Text.Error>
                    </Dialog.Body>
                    <Dialog.Footer>
                        <Clickable.Button v-if="!isNew" variant="ghost" class="palette-danger me-auto" @click="emit('delete')">
                            <Trash2Icon />Delete
                        </Clickable.Button>
                        <Dialog.Close variant="outline" size="md">Cancel</Dialog.Close>
                        <Clickable.Button type="submit" class="palette-neutral">{{
                            isNew ? "Create event" : "Save changes"
                        }}</Clickable.Button>
                    </Dialog.Footer>
                </Form>
            </Dialog.Content>
        </Dialog.Portal>
    </Dialog.Root>
</template>
