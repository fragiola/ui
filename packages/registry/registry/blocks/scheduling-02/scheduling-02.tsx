"use client";

import type {
    CalendarEngineEventOf,
    CommandResult,
    ViewType,
} from "@fragiola/calendar-react";
import { CircleCheckIcon, PlusIcon } from "lucide-react";
import {
    useCallback,
    useId,
    useLayoutEffect,
    useMemo,
    useRef,
    useState,
    useSyncExternalStore,
} from "react";
import { Clickable } from "#/atoms/clickable";
import { Text } from "#/atoms/text";
import { CalendarSidebar } from "#/blocks/scheduling-02/components/calendar-sidebar";
import { CalendarsDrawer } from "#/blocks/scheduling-02/components/calendars-drawer";
import {
    DeleteEventDialog,
    type DeleteScope,
} from "#/blocks/scheduling-02/components/delete-event-dialog";
import {
    type Editing,
    EventDialog,
} from "#/blocks/scheduling-02/components/event-dialog";
import { TeamCalendarView } from "#/blocks/scheduling-02/components/team-calendar-view";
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
// The one prop is `className`, the palette channel (`palette-surface-blue`).
export function Scheduling02({ className }: { className?: string }) {
    return (
        <Toast.Provider>
            <TeamCalendar className={className} />
            <Toast.Template.Simple />
        </Toast.Provider>
    );
}

function TeamCalendar({ className }: { className?: string | undefined }) {
    const toasts = Toast.useToastManager<ToastData>();
    const titleId = useId();
    const [model] = useState(createTeamCalendar);
    const state = useSyncExternalStore(
        useCallback((listener) => model.subscribe(listener), [model]),
        () => model.state,
        () => model.state,
    );
    const [root, narrow] = useNarrow<HTMLDivElement>(1024);
    const [main, compact] = useNarrow<HTMLDivElement>(640);
    const title = useRef<HTMLHeadingElement>(null);
    const [announcement, setAnnouncement] = useState("");
    const [drawerOpen, setDrawerOpen] = useState(false);
    // The event dialog: what it edits and the draft it opens with.
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editing, setEditing] = useState<Editing>({ kind: "new" });
    const [initial, setInitial] = useState<EventDraft>(newDraft);
    const [confirmOpen, setConfirmOpen] = useState(false);

    // Where the focus goes once a dialog closes: the event saved (looked
    // up when the dialog asks, so it is the element now shown), the title
    // once an event is deleted, else back to what opened the dialog.
    const opener = useRef<HTMLElement | null>(null);
    const changed = useRef<{ eventId: string } | "deleted" | null>(null);
    const finalFocus = useMemo(
        () => ({
            get current(): HTMLElement | null {
                const target = changed.current;
                if (target === "deleted") return title.current;
                if (target) {
                    return (
                        root.current?.querySelector<HTMLElement>(
                            `[data-event-id="${CSS.escape(target.eventId)}"]`,
                        ) ?? title.current
                    );
                }
                return opener.current;
            },
        }),
        [root],
    );

    // The view follows the block's width until the reader picks one: a
    // week beside the side panel, a day without it, the list on a phone.
    const autoView = useRef<ViewType>("week");
    useLayoutEffect(() => {
        const current = model.state.view.type;
        if (current !== autoView.current) return;
        const next = compact ? "list" : narrow ? "day" : "week";
        autoView.current = next;
        if (current !== next) model.run("view.set", { type: next });
    }, [compact, narrow, model]);

    const visible = Object.fromEntries(
        state.calendars.map((calendar) => [
            calendar.id,
            calendar.visible !== false,
        ]),
    );
    const anchor = parseDate(state.view.anchorDate);

    const done = (heading: string, description: string) =>
        toasts.add({
            title: heading,
            description,
            data: { icon: <CircleCheckIcon />, palette: "palette-green" },
        });

    const openDialog = (next: Editing, draft: EventDraft) => {
        opener.current =
            document.activeElement instanceof HTMLElement
                ? document.activeElement
                : null;
        changed.current = null;
        setEditing(next);
        setInitial(draft);
        setDrawerOpen(false);
        setDialogOpen(true);
    };

    const goTo = (date: PlainDate) =>
        model.run("view.go-to", { date: isoDate(date) });

    function toggle(calendarId: string, show: boolean) {
        model.run("calendar.set-visible", { calendarId, visible: show });
        const name =
            CALENDARS.find((calendar) => calendar.id === calendarId)?.title ??
            "The calendar";
        setAnnouncement(`${name} ${show ? "shown" : "hidden"}.`);
    }

    // Saves the dialog's draft: an error's message when the calendar
    // refuses it (a series stays all day or timed).
    function save(draft: EventDraft): string | null {
        const span = spanOfDraft(draft);
        if (!span || !draft.dates) return "Pick the event's days.";
        const rule = ruleOf(draft);
        const fields = {
            title: draft.title.trim(),
            calendarId: draft.calendarId,
            ...span,
        };
        let result: CommandResult<unknown>;
        let eventId: string;
        if (editing.kind === "new") {
            const added = model.run("event.add", {
                ...fields,
                ...(rule ? { recurrence: { rule } } : {}),
            });
            result = added;
            eventId = added.ok ? added.value.eventId : "";
        } else {
            const occurrence = model.get("occurrence-by", {
                id: editing.occurrenceId,
            });
            const event =
                occurrence && model.get("event-by", { id: occurrence.eventId });
            if (!event) return "This event no longer exists.";
            eventId = event.id;
            const before = event.recurrence?.rule ?? null;
            // A series moves as a whole, by this occurrence's change.
            const target = editing.recurring
                ? { occurrenceId: editing.occurrenceId, scope: "all" as const }
                : {};
            const update = {
                command: "event.update" as const,
                payload: { eventId, ...fields, ...(rule ? target : {}) },
            };
            const repeat = {
                command: "event.set-recurrence" as const,
                payload: { eventId, recurrence: rule ? { rule } : null },
            };
            // No longer repeating: the series ends first, so this
            // occurrence becomes the event.
            const commands =
                rule === before
                    ? [update]
                    : rule
                      ? [update, repeat]
                      : [repeat, update];
            result = model.run("batch", { commands });
        }
        if (!result.ok) {
            return result.error.path?.endsWith("/allDay")
                ? "A repeating event stays all day or timed. Set Repeat to “Does not repeat” to change it."
                : `The calendar refused it: ${result.error.message}.`;
        }
        goTo(draft.dates.start);
        changed.current = { eventId };
        setDialogOpen(false);
        done(
            editing.kind === "new" ? "Event created" : "Event updated",
            `${fields.title}, ${whenOf(span)}.`,
        );
        return null;
    }

    function remove(scope: DeleteScope) {
        if (editing.kind !== "edit") return;
        const occurrence = model.get("occurrence-by", {
            id: editing.occurrenceId,
        });
        if (!occurrence) return;
        const name = titleOf(model, editing.occurrenceId);
        const result = model.run(
            "event.remove",
            editing.recurring
                ? {
                      eventId: occurrence.eventId,
                      occurrenceId: occurrence.occurrenceId,
                      scope,
                  }
                : { eventId: occurrence.eventId },
        );
        if (!result.ok) return;
        changed.current = "deleted";
        setConfirmOpen(false);
        done(
            editing.recurring && scope === "all"
                ? "Series deleted"
                : "Event deleted",
            editing.recurring && scope === "all"
                ? `Every “${name}” was removed.`
                : `${name}, ${whenOf(occurrence)}, was removed.`,
        );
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
        const name =
            model.get("event-by", { id: event.eventId })?.title ?? "The event";
        const moved = event.kind === "move";
        setAnnouncement("");
        done(
            moved ? "Event moved" : "Event resized",
            `${name}, ${whenOf(event)}.`,
        );
    };
    const onAnnounce = ({
        announcement,
    }: CalendarEngineEventOf<"announce">) => {
        const name = (occurrenceId: string | null) =>
            occurrenceId ? titleOf(model, occurrenceId) : "The event";
        switch (announcement.kind) {
            case "grab":
                setAnnouncement(
                    `${name(announcement.occurrenceId)} grabbed. The arrows move it, Shift and the arrows resize it, Enter drops it, Escape cancels.`,
                );
                break;
            case "drag-over":
                setAnnouncement(
                    announcement.preview
                        ? whenOf(announcement.preview)
                        : "It cannot go there.",
                );
                break;
            case "drag-cancel":
                setAnnouncement(
                    `${name(announcement.occurrenceId)} was not moved.`,
                );
                break;
            default:
                break;
        }
    };

    const newEvent = (
        <Clickable.Button
            className="palette-neutral"
            onClick={() => openDialog({ kind: "new" }, newDraft())}
        >
            <PlusIcon />
            New event
        </Clickable.Button>
    );
    const sidebar = (
        <CalendarSidebar
            date={anchor}
            visible={visible}
            onDateChange={(date) => {
                goTo(date);
                setDrawerOpen(false);
            }}
            onVisibleChange={toggle}
        >
            {narrow ? null : newEvent}
        </CalendarSidebar>
    );
    const editedTitle =
        editing.kind === "edit" ? titleOf(model, editing.occurrenceId) : "";

    return (
        <div
            ref={root}
            className={cn(
                "palette-surface @container flex h-full min-h-0 w-full flex-col gap-4 bg-palette-base p-4 text-palette-contrast sm:p-6",
                className,
            )}
        >
            <header className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex min-w-0 flex-col gap-1">
                    <Text.Heading
                        id={titleId}
                        ref={title}
                        tabIndex={-1}
                        className="outline-none"
                    >
                        Team calendar
                    </Text.Heading>
                    <p className="text-sm text-palette-accent/85">
                        Product team · {CALENDARS.length} calendars
                    </p>
                </div>
                {narrow && (
                    <div className="flex flex-wrap gap-2">
                        <CalendarsDrawer
                            open={drawerOpen}
                            onOpenChange={setDrawerOpen}
                        >
                            {sidebar}
                        </CalendarsDrawer>
                        {newEvent}
                    </div>
                )}
            </header>
            <div className="flex min-h-0 flex-1 gap-6">
                {!narrow && (
                    <aside
                        aria-label="Calendars"
                        className="flex w-64 shrink-0 flex-col overflow-y-auto"
                    >
                        {sidebar}
                    </aside>
                )}
                <section
                    ref={main}
                    aria-labelledby={titleId}
                    className="flex min-h-0 min-w-0 flex-1 flex-col"
                >
                    <TeamCalendarView
                        model={model}
                        onEventClick={onEventClick}
                        onSelect={onSelect}
                        onEventDrop={onEventDrop}
                        onAnnounce={onAnnounce}
                    />
                </section>
            </div>
            <p aria-live="polite" className="sr-only">
                {announcement}
            </p>
            <EventDialog
                open={dialogOpen}
                editing={editing}
                initial={initial}
                onOpenChange={setDialogOpen}
                onSave={save}
                onDelete={() => {
                    setDialogOpen(false);
                    setConfirmOpen(true);
                }}
                finalFocus={finalFocus}
            />
            <DeleteEventDialog
                open={confirmOpen}
                title={editedTitle}
                recurring={editing.kind === "edit" && editing.recurring}
                onOpenChange={setConfirmOpen}
                onConfirm={remove}
                finalFocus={finalFocus}
            />
        </div>
    );
}
