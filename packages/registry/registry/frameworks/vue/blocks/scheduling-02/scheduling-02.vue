<script setup lang="ts">
import type { CalendarEngineEventOf, CommandResult, ViewType } from "@fragiola/calendar-vue";
import { CircleCheckIcon, PlusIcon } from "@lucide/vue";
import {
    type ComponentPublicInstance,
    computed,
    type HTMLAttributes,
    onBeforeUnmount,
    ref,
    shallowRef,
    useId,
    useTemplateRef,
    watch,
} from "vue";
import { Clickable } from "#/atoms/clickable";
import { Text } from "#/atoms/text";
import CalendarSidebar from "#/blocks/scheduling-02/components/calendar-sidebar.vue";
import CalendarsDrawer from "#/blocks/scheduling-02/components/calendars-drawer.vue";
import DeleteEventDialog, { type DeleteScope } from "#/blocks/scheduling-02/components/delete-event-dialog.vue";
import EventDialog, { type Editing } from "#/blocks/scheduling-02/components/event-dialog.vue";
import TeamCalendarView from "#/blocks/scheduling-02/components/team-calendar-view.vue";
import { useNarrow } from "#/blocks/scheduling-02/components/use-narrow";
import {
    CALENDARS,
    createTeamCalendar,
    draftOf,
    type EventDraft,
    isoDate,
    newDraft,
    type PlainDate,
    parseDate,
    ruleOf,
    spanOfDraft,
    titleOf,
    whenOf,
} from "#/blocks/scheduling-02/data";
import { cn } from "#/lib/cn";
import { Toast, type ToastData } from "#/ui/toast";

// Scheduling 02 — a team calendar on the Event Calendar: beside it, a side
// panel with New event, a month that moves the view to the date picked and
// the team's calendars, each a check box in its palette that shows or
// hides its events. The calendar shows a month, a week, a day or a list;
// select a span to create an event there, click an event to edit or
// delete it (a validated dialog: title, calendar, all day, days, times and
// repeat), and drag an event or its edge to move or resize it (on the
// keyboard: Space, the arrows, Enter). Every change ends in a toast. On the
// fixtures in `data.ts`, a few weeks around today with recurring and
// multi-day events. Mount it in the app's calendar route: it fills the
// height it is given. Narrower than 64rem the side panel goes behind a
// Calendars button (a drawer) and the calendar opens on today, and with
// less than 40rem for the calendar it opens on the list.
//
// The one prop is `class`, the palette channel (`palette-surface-blue`).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();

// The queue, made here and handed to the Provider (one SFC: the block has
// no inner component to read it from inside).
const toasts = Toast.createToastManager<ToastData>();
const titleId = useId();
const model = createTeamCalendar();
// The model's state, replaced on each change (React's useSyncExternalStore).
const state = shallowRef(model.state);
const unsubscribe = model.subscribe(() => {
    state.value = model.state;
});
onBeforeUnmount(unsubscribe);
const root = useTemplateRef<HTMLDivElement>("root");
const main = useTemplateRef<HTMLElement>("main");
const narrow = useNarrow(root, 1024);
const compact = useNarrow(main, 640);
const title = useTemplateRef<ComponentPublicInstance>("title");
const announcement = ref("");
const drawerOpen = ref(false);
// The event dialog: what it edits and the draft it opens with.
const dialogOpen = ref(false);
const editing = ref<Editing>({ kind: "new" });
const initial = ref<EventDraft>(newDraft());
const confirmOpen = ref(false);

// Where the focus goes once a dialog closes: the event saved (looked up
// when the dialog asks, so it is the element now shown), the title once an
// event is deleted, else back to what opened the dialog.
let opener: HTMLElement | null = null;
let changed: { eventId: string } | "deleted" | null = null;
const titleElement = () => (title.value?.$el as HTMLElement | undefined) ?? null;
function finalFocus(): HTMLElement | null {
    const target = changed;
    if (target === "deleted") return titleElement();
    if (target) {
        return (
            root.value?.querySelector<HTMLElement>(`[data-event-id="${CSS.escape(target.eventId)}"]`) ??
            titleElement()
        );
    }
    return opener;
}

// The view follows the block's width until the reader picks one: a week
// beside the side panel, a day without it, the list on a phone.
let autoView: ViewType = "week";
watch(
    [compact, narrow],
    ([isCompact, isNarrow]) => {
        const current = model.state.view.type;
        if (current !== autoView) return;
        const next = isCompact ? "list" : isNarrow ? "day" : "week";
        autoView = next;
        if (current !== next) model.run("view.set", { type: next });
    },
    { flush: "sync" },
);

const visible = computed(() =>
    Object.fromEntries(state.value.calendars.map((calendar) => [calendar.id, calendar.visible !== false])),
);
const anchor = computed(() => parseDate(state.value.view.anchorDate));

const done = (heading: string, description: string) =>
    toasts.add({
        title: heading,
        description,
        data: { icon: CircleCheckIcon, palette: "palette-green" },
    });

const openDialog = (next: Editing, draft: EventDraft) => {
    opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    changed = null;
    editing.value = next;
    initial.value = draft;
    drawerOpen.value = false;
    dialogOpen.value = true;
};

const goTo = (date: PlainDate) => model.run("view.go-to", { date: isoDate(date) });

function toggle(calendarId: string, show: boolean) {
    model.run("calendar.set-visible", { calendarId, visible: show });
    const name = CALENDARS.find((calendar) => calendar.id === calendarId)?.title ?? "The calendar";
    announcement.value = `${name} ${show ? "shown" : "hidden"}.`;
}

function pickDate(date: PlainDate) {
    goTo(date);
    drawerOpen.value = false;
}

// Saves the dialog's draft: an error's message when the calendar refuses
// it (a series stays all day or timed).
function save(draft: EventDraft): string | null {
    const span = spanOfDraft(draft);
    if (!span || !draft.dates) return "Pick the event's days.";
    const rule = ruleOf(draft);
    const fields = {
        title: draft.title.trim(),
        calendarId: draft.calendarId,
        ...span,
    };
    const current = editing.value;
    let result: CommandResult<unknown>;
    let eventId: string;
    if (current.kind === "new") {
        const added = model.run("event.add", {
            ...fields,
            ...(rule ? { recurrence: { rule } } : {}),
        });
        result = added;
        eventId = added.ok ? added.value.eventId : "";
    } else {
        const occurrence = model.get("occurrence-by", {
            id: current.occurrenceId,
        });
        const event = occurrence && model.get("event-by", { id: occurrence.eventId });
        if (!event) return "This event no longer exists.";
        eventId = event.id;
        const before = event.recurrence?.rule ?? null;
        // A series moves as a whole, by this occurrence's change.
        const target = current.recurring ? { occurrenceId: current.occurrenceId, scope: "all" as const } : {};
        const update = {
            command: "event.update" as const,
            payload: { eventId, ...fields, ...(rule ? target : {}) },
        };
        const repeat = {
            command: "event.set-recurrence" as const,
            payload: { eventId, recurrence: rule ? { rule } : null },
        };
        // No longer repeating: the series ends first, so this occurrence
        // becomes the event.
        const commands = rule === before ? [update] : rule ? [update, repeat] : [repeat, update];
        result = model.run("batch", { commands });
    }
    if (!result.ok) {
        return result.error.path?.endsWith("/allDay")
            ? "A repeating event stays all day or timed. Set Repeat to “Does not repeat” to change it."
            : `The calendar refused it: ${result.error.message}.`;
    }
    goTo(draft.dates.start);
    changed = { eventId };
    dialogOpen.value = false;
    done(current.kind === "new" ? "Event created" : "Event updated", `${fields.title}, ${whenOf(span)}.`);
    return null;
}

function remove(scope: DeleteScope) {
    const current = editing.value;
    if (current.kind !== "edit") return;
    const occurrence = model.get("occurrence-by", {
        id: current.occurrenceId,
    });
    if (!occurrence) return;
    const name = titleOf(model, current.occurrenceId);
    const result = model.run(
        "event.remove",
        current.recurring
            ? {
                  eventId: occurrence.eventId,
                  occurrenceId: occurrence.occurrenceId,
                  scope,
              }
            : { eventId: occurrence.eventId },
    );
    if (!result.ok) return;
    changed = "deleted";
    confirmOpen.value = false;
    done(
        current.recurring && scope === "all" ? "Series deleted" : "Event deleted",
        current.recurring && scope === "all"
            ? `Every “${name}” was removed.`
            : `${name}, ${whenOf(occurrence)}, was removed.`,
    );
}

function askDelete() {
    dialogOpen.value = false;
    confirmOpen.value = true;
}

// The engine's gestures.
const onSelect = (event: CalendarEngineEventOf<"select">) => {
    model.run("selection.clear", {});
    openDialog({ kind: "new" }, newDraft(event.range));
};
const onEventClick = (event: CalendarEngineEventOf<"event-click">) => {
    const draft = draftOf(model, event.occurrenceId);
    if (!draft) return;
    openDialog(
        {
            kind: "edit",
            occurrenceId: event.occurrenceId,
            recurring: model.is("event-recurring", {
                eventId: event.eventId,
            }),
        },
        draft,
    );
};
const onEventDrop = (event: CalendarEngineEventOf<"drop">) => {
    const name = model.get("event-by", { id: event.eventId })?.title ?? "The event";
    const moved = event.kind === "move";
    announcement.value = "";
    done(moved ? "Event moved" : "Event resized", `${name}, ${whenOf(event)}.`);
};
const onAnnounce = ({ announcement: said }: CalendarEngineEventOf<"announce">) => {
    const name = (occurrenceId: string | null) => (occurrenceId ? titleOf(model, occurrenceId) : "The event");
    switch (said.kind) {
        case "grab":
            announcement.value = `${name(said.occurrenceId)} grabbed. The arrows move it, Shift and the arrows resize it, Enter drops it, Escape cancels.`;
            break;
        case "drag-over":
            announcement.value = said.preview ? whenOf(said.preview) : "It cannot go there.";
            break;
        case "drag-cancel":
            announcement.value = `${name(said.occurrenceId)} was not moved.`;
            break;
        default:
            break;
    }
};

const editedTitle = computed(() => {
    // Read again when the model changes (a rename).
    void state.value;
    const current = editing.value;
    return current.kind === "edit" ? titleOf(model, current.occurrenceId) : "";
});
</script>

<template>
    <Toast.Provider :toast-manager="toasts">
        <div
            ref="root"
            :class="
                cn(
                    'palette-surface @container flex h-full min-h-0 w-full flex-col gap-4 bg-palette-base p-4 text-palette-contrast sm:p-6',
                    props.class,
                )
            "
        >
            <header class="flex flex-wrap items-center justify-between gap-3">
                <div class="flex min-w-0 flex-col gap-1">
                    <Text.Heading :id="titleId" ref="title" :tabindex="-1" class="outline-none">Team calendar</Text.Heading>
                    <p class="text-sm text-palette-accent/85">Product team · {{ CALENDARS.length }} calendars</p>
                </div>
                <div v-if="narrow" class="flex flex-wrap gap-2">
                    <CalendarsDrawer v-model:open="drawerOpen">
                        <CalendarSidebar
                            :date="anchor"
                            :visible="visible"
                            @date-change="pickDate"
                            @visible-change="toggle"
                        />
                    </CalendarsDrawer>
                    <Clickable.Button class="palette-neutral" @click="openDialog({ kind: 'new' }, newDraft())">
                        <PlusIcon />New event
                    </Clickable.Button>
                </div>
            </header>
            <div class="flex min-h-0 flex-1 gap-6">
                <aside v-if="!narrow" aria-label="Calendars" class="flex w-64 shrink-0 flex-col overflow-y-auto">
                    <CalendarSidebar :date="anchor" :visible="visible" @date-change="pickDate" @visible-change="toggle">
                        <Clickable.Button class="palette-neutral" @click="openDialog({ kind: 'new' }, newDraft())">
                            <PlusIcon />New event
                        </Clickable.Button>
                    </CalendarSidebar>
                </aside>
                <section ref="main" :aria-labelledby="titleId" class="flex min-h-0 min-w-0 flex-1 flex-col">
                    <TeamCalendarView
                        :model="model"
                        @event-click="onEventClick"
                        @select="onSelect"
                        @event-drop="onEventDrop"
                        @announce="onAnnounce"
                    />
                </section>
            </div>
            <p aria-live="polite" class="sr-only">{{ announcement }}</p>
            <EventDialog
                v-model:open="dialogOpen"
                :editing="editing"
                :initial="initial"
                :final-focus="finalFocus"
                @save="save"
                @delete="askDelete"
            />
            <DeleteEventDialog
                v-model:open="confirmOpen"
                :title="editedTitle"
                :recurring="editing.kind === 'edit' && editing.recurring"
                :final-focus="finalFocus"
                @confirm="remove"
            />
        </div>
        <Toast.Template.Simple />
    </Toast.Provider>
</template>
