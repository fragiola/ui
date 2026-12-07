<script lang="ts">
/** A link into the task: the task it waits for. */
export type Predecessor = { linkId: string; name: string };
</script>

<script setup lang="ts">
import type { GanttTask } from "@fragiola/gantt-vue";
import { Trash2Icon, XIcon } from "@lucide/vue";
import { computed, ref, useId, watch } from "vue";
import { Clickable } from "#/atoms/clickable";
import { Input } from "#/atoms/fields";
import {
    dataOf,
    PEOPLE,
    type Person,
    PHASES,
    type PhaseId,
    type PlainDate,
    personOf,
    type TaskDraft,
    validateTask,
} from "#/blocks/project-01/data";
import { foundation } from "#/families/foundation";
import { Avatar } from "#/ui/avatar";
import { Combobox } from "#/ui/combobox";
import { DatePicker } from "#/ui/date-picker";
import { DateRangePicker } from "#/ui/date-range-picker";
import { Drawer } from "#/ui/drawer";
import { Field } from "#/ui/field";
import { Form } from "#/ui/form";
import { RangeCalendar } from "#/ui/range-calendar";
import { Select } from "#/ui/select";
import { Slider } from "#/ui/slider";

type Side = "left" | "right";

// The inline end, as Drawer's physical side: the right in a left-to-right
// page, the left in a right-to-left one.
const inlineEnd = (element: Element | null): Side =>
    element && getComputedStyle(element).direction === "rtl" ? "left" : "right";

const LONG = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
});

const formatDate = ({ year, month, day }: PlainDate) => LONG.format(new Date(year, month - 1, day));

const PHASE_ITEMS = Object.fromEntries(PHASES.map((phase) => [phase.id, phase.name]));

// The task's details, in a drawer from the inline end: its name, its owner
// (a Combobox of the people, each with their avatar), its dates (a range
// for a task, one day for a milestone; a phase's follow its tasks), its
// progress (a Slider) and the tasks it waits for, each removable. A new
// task also picks its phase. Checked on save (a message under the field,
// the focus on it); `@save` applies the draft to the chart and closes the
// drawer, `@delete` asks to delete the task. Opened from code: selecting a
// task opens it with that task, "Add task" with `task` null.
const props = defineProps<{
    open: boolean;
    /** the task edited; `null` adds one */
    task: GanttTask | null;
    predecessors: readonly Predecessor[];
    /** a new task's draft, filled in */
    start: TaskDraft;
    /** an element of the block, to read the reading direction from */
    anchor: HTMLElement | null;
}>();

const emit = defineEmits<{
    openChange: [open: boolean];
    save: [draft: TaskDraft];
    delete: [];
}>();

const draft = ref<TaskDraft>(props.start);
const errors = ref<Partial<Record<"name" | "range", string>>>({});
const side = ref<Side>("right");
const id = useId();
// Opening (a task, or none) starts a new draft and reads the reading
// direction, before the drawer renders: the popup mounts on the right side
// from its first frame.
watch([() => props.task?.id, () => props.open], () => {
    if (!props.open) return;
    side.value = inlineEnd(props.anchor);
    draft.value = props.start;
    errors.value = {};
});

const kind = computed(() => props.task?.type ?? "task");
const change = (patch: Partial<TaskDraft>) => {
    draft.value = { ...draft.value, ...patch };
    const next = { ...errors.value };
    if ("name" in patch) delete next.name;
    if ("range" in patch) delete next.range;
    errors.value = next;
};

function save(event: SubmitEvent) {
    event.preventDefault();
    const form = event.currentTarget as HTMLFormElement;
    const found = validateTask(draft.value, kind.value === "milestone");
    errors.value = found;
    if (found.name) {
        form.querySelector<HTMLElement>('input[name="name"]')?.focus();
        return;
    }
    if (found.range) {
        form.querySelector<HTMLElement>("[data-field=dates] button")?.focus();
        return;
    }
    emit("save", { ...draft.value, name: draft.value.name.trim() });
}

const owner = computed(() => personOf(draft.value.assignee ?? undefined) ?? null);
const kept = computed(() => props.predecessors.filter((link) => draft.value.links.includes(link.linkId)));
const title = computed(() => (props.task ? dataOf(props.task).name : "New task"));
const description = computed(() =>
    props.task
        ? kind.value === "summary"
            ? `${title.value}: a phase, its dates follow its tasks.`
            : `${title.value}: its owner, dates, progress and the tasks it waits for.`
        : "A task in one of the phases, starting today.",
);
</script>

<template>
    <Drawer.Root
        :swipe-direction="side"
        :open="props.open"
        @update:open="(open: boolean) => emit('openChange', open)"
    >
        <Drawer.Portal>
            <Drawer.Backdrop />
            <Drawer.Viewport :side="side">
                <Drawer.Popup :side="side">
                    <Drawer.Content>
                        <Form novalidate class="contents" @submit="save">
                            <Drawer.Header>
                                <Drawer.Title>{{ props.task ? "Task details" : "Add task" }}</Drawer.Title>
                                <Drawer.Description>{{ description }}</Drawer.Description>
                            </Drawer.Header>
                            <Drawer.Body class="flex flex-col gap-5">
                                <Field.Root :invalid="Boolean(errors.name)">
                                    <Field.Label>Name</Field.Label>
                                    <Field.Row>
                                        <Field.Body>
                                            <Input
                                                name="name"
                                                autocomplete="off"
                                                :value="draft.name"
                                                @update:value="(name: string) => change({ name })"
                                            />
                                        </Field.Body>
                                    </Field.Row>
                                    <Field.Error v-if="errors.name" match>{{ errors.name }}</Field.Error>
                                </Field.Root>
                                <Field.Root v-if="!props.task">
                                    <Field.Label>Phase</Field.Label>
                                    <Select.Root
                                        :items="PHASE_ITEMS"
                                        :value="draft.phase"
                                        @update:value="(phase: string) => change({ phase: phase as PhaseId })"
                                    >
                                        <Select.Trigger>
                                            <Select.Value />
                                        </Select.Trigger>
                                        <Select.Content>
                                            <Select.Item v-for="phase in PHASES" :key="phase.id" :value="phase.id">{{
                                                phase.name
                                            }}</Select.Item>
                                        </Select.Content>
                                    </Select.Root>
                                </Field.Root>
                                <Field.Root v-if="kind !== 'summary'">
                                    <Field.Label>Owner</Field.Label>
                                    <Combobox.Root
                                        :items="PEOPLE"
                                        :value="owner"
                                        @update:value="(person: Person | null) => change({ assignee: person?.value ?? null })"
                                    >
                                        <Combobox.InputGroup>
                                            <Avatar.Root v-if="owner" aria-hidden="true" class="size-5">
                                                <Avatar.Fallback class="text-xs">{{ owner.initials }}</Avatar.Fallback>
                                            </Avatar.Root>
                                            <Combobox.Input placeholder="Search people…" />
                                            <Combobox.Clear aria-label="Clear the owner" />
                                            <Combobox.Trigger aria-label="Show people" />
                                        </Combobox.InputGroup>
                                        <Combobox.Content>
                                            <Combobox.List v-slot="{ entry: person }: { entry: Person }">
                                                <Combobox.Item :key="person.value" :value="person">
                                                    <Avatar.Root aria-hidden="true" class="size-6">
                                                        <Avatar.Fallback class="text-xs">{{ person.initials }}</Avatar.Fallback>
                                                    </Avatar.Root>{{ person.label }}
                                                </Combobox.Item>
                                            </Combobox.List>
                                            <Combobox.Empty>No one by that name.</Combobox.Empty>
                                        </Combobox.Content>
                                    </Combobox.Root>
                                </Field.Root>
                                <Field.Root v-if="kind === 'task'" data-field="dates" :invalid="Boolean(errors.range)">
                                    <Field.Label :id="`${id}-dates-label`">Dates</Field.Label>
                                    <DateRangePicker.Root
                                        :value="draft.range"
                                        @update:value="(range: TaskDraft['range']) => change({ range })"
                                    >
                                        <DateRangePicker.Trigger
                                            :id="`${id}-dates-trigger`"
                                            :aria-labelledby="`${id}-dates-label ${id}-dates-trigger`"
                                        >
                                            <template v-if="draft.range">{{
                                                `${formatDate(draft.range.start)} – ${formatDate(draft.range.end)}`
                                            }}</template>
                                            <span v-else class="text-palette-accent/85">Pick the dates</span>
                                        </DateRangePicker.Trigger>
                                        <DateRangePicker.Content aria-label="Choose the dates">
                                            <RangeCalendar.Template.Simple />
                                        </DateRangePicker.Content>
                                    </DateRangePicker.Root>
                                    <Field.Error v-if="errors.range" match>{{ errors.range }}</Field.Error>
                                </Field.Root>
                                <Field.Root v-if="kind === 'milestone'" data-field="dates">
                                    <Field.Label :id="`${id}-date-label`">Date</Field.Label>
                                    <DatePicker.Template.Simple
                                        :id="`${id}-date-trigger`"
                                        :aria-labelledby="`${id}-date-label ${id}-date-trigger`"
                                        :value="draft.range?.start ?? null"
                                        @update:value="
                                            (date: PlainDate | null) => date && change({ range: { start: date, end: date } })
                                        "
                                    />
                                </Field.Root>
                                <Slider.Root
                                    v-if="kind === 'task'"
                                    :value="draft.progress"
                                    :min="0"
                                    :max="100"
                                    :step="5"
                                    :format="{ style: 'unit', unit: 'percent' }"
                                    class="flex flex-col gap-2"
                                    @update:value="
                                        (value: number | readonly number[]) =>
                                            change({ progress: Array.isArray(value) ? (value[0] ?? 0) : (value as number) })
                                    "
                                >
                                    <div class="flex items-center justify-between">
                                        <Slider.Label>Progress</Slider.Label>
                                        <Slider.Value />
                                    </div>
                                    <Slider.Control>
                                        <Slider.Track>
                                            <Slider.Indicator />
                                            <Slider.Thumb aria-label="Progress" />
                                        </Slider.Track>
                                    </Slider.Control>
                                </Slider.Root>
                                <section
                                    v-if="props.task && kind !== 'summary'"
                                    :aria-labelledby="`${id}-links-label`"
                                    class="flex flex-col gap-2"
                                >
                                    <h3 :id="`${id}-links-label`" class="text-sm font-medium text-palette-accent">Waits for</h3>
                                    <p v-if="kept.length === 0" class="text-sm text-palette-accent/85">
                                        Nothing: draw a link from another bar's end to this one.
                                    </p>
                                    <ul
                                        v-else
                                        :class="foundation.panel({ class: 'flex flex-col divide-y divide-palette-line' })"
                                    >
                                        <li
                                            v-for="link in kept"
                                            :key="link.linkId"
                                            class="flex items-center gap-2 py-1 ps-3 pe-1 text-sm"
                                        >
                                            <span class="min-w-0 flex-1 truncate">{{ link.name }}</span>
                                            <Clickable.Button
                                                variant="icon"
                                                size="sm"
                                                shape="square"
                                                :aria-label="`Remove the link from ${link.name}`"
                                                @click="change({ links: draft.links.filter((id) => id !== link.linkId) })"
                                            >
                                                <XIcon aria-hidden="true" />
                                            </Clickable.Button>
                                        </li>
                                    </ul>
                                </section>
                                <Clickable.Button
                                    v-if="props.task && kind !== 'summary'"
                                    variant="outline"
                                    class="palette-danger self-start"
                                    @click="emit('delete')"
                                >
                                    <Trash2Icon aria-hidden="true" />Delete task
                                </Clickable.Button>
                            </Drawer.Body>
                            <Drawer.Footer>
                                <Drawer.Close variant="outline" size="md">Cancel</Drawer.Close>
                                <Clickable.Button type="submit" class="palette-neutral">{{
                                    props.task ? "Save changes" : "Add task"
                                }}</Clickable.Button>
                            </Drawer.Footer>
                        </Form>
                    </Drawer.Content>
                </Drawer.Popup>
            </Drawer.Viewport>
        </Drawer.Portal>
    </Drawer.Root>
</template>
