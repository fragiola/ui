import { NgTemplateOutlet } from "@angular/common";
import {
    Component,
    computed,
    DestroyRef,
    ElementRef,
    effect,
    inject,
    input,
    signal,
    untracked,
    viewChild,
} from "@angular/core";
import type {
    CalendarEngineEventOf,
    CommandResult,
    ViewType,
} from "@fragiola/calendar-angular";
import { LucideCircleCheck, LucidePlus } from "@lucide/angular";
import { CLICKABLE } from "#/atoms/clickable";
import { TEXT } from "#/atoms/text";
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
import { injectNarrow } from "#/blocks/scheduling-02/components/use-narrow";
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
import { createToastManager, TOAST } from "#/ui/toast";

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
// A component on the consumer's element (`<div fuiScheduling02>`), the
// block's root; its one input is `class`, the palette channel
// (`palette-surface-blue`). The block's toasts are its own queue, given to
// its Provider (React's TeamCalendar sits inside the Provider and reads it
// with `useToastManager`; here the root is that component).

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** React's useId: the title's id, per block. */
let ids = 0;

@Component({
    selector: "[fuiScheduling02]",
    imports: [
        NgTemplateOutlet,
        LucidePlus,
        CLICKABLE,
        TEXT,
        TOAST,
        CalendarSidebar,
        CalendarsDrawer,
        DeleteEventDialog,
        EventDialog,
        TeamCalendarView,
    ],
    host: { "[class]": "classes()" },
    template: `
        <ng-container fuiToastProvider [toastManager]="toasts">
            <header [class]="header">
                <div [class]="intro">
                    <h1 #title fuiTextHeading [id]="titleId" tabindex="-1" [class]="titleClass">Team calendar</h1>
                    <p [class]="secondary">Product team · {{ calendarCount }} calendars</p>
                </div>
                @if (narrow()) {
                    <div [class]="actions">
                        <div fuiCalendarsDrawer [open]="drawerOpen()" (openChange)="drawerOpen.set($event)">
                            <ng-template><ng-container [ngTemplateOutlet]="sidebar" /></ng-template>
                        </div>
                        <ng-container [ngTemplateOutlet]="newEvent" />
                    </div>
                }
            </header>
            <div [class]="columns">
                @if (!narrow()) {
                    <aside aria-label="Calendars" [class]="aside">
                        <ng-container [ngTemplateOutlet]="sidebar" />
                    </aside>
                }
                <section #main [attr.aria-labelledby]="titleId" [class]="mainClass">
                    <div
                        fuiTeamCalendarView
                        [model]="model"
                        (eventClick)="eventClick($event)"
                        (rangeSelect)="select($event)"
                        (eventDrop)="eventDrop($event)"
                        (announce)="announce($event)"
                    ></div>
                </section>
            </div>
            <p aria-live="polite" [class]="srOnly">{{ announcement() }}</p>
            <div
                fuiEventDialog
                [open]="dialogOpen()"
                [editing]="editing()"
                [initial]="initial()"
                [save]="save"
                [finalFocus]="finalFocus"
                (openChange)="dialogOpen.set($event)"
                (delete)="confirmDelete()"
            ></div>
            <div
                fuiDeleteEventDialog
                [open]="confirmOpen()"
                [title]="editedTitle()"
                [recurring]="recurring()"
                [finalFocus]="finalFocus"
                (openChange)="confirmOpen.set($event)"
                (confirm)="remove($event)"
            ></div>
            <div fuiToastTemplateSimple></div>
        </ng-container>

        <ng-template #newEvent>
            <button fuiClickableButton [class]="primary" (click)="newEventClick()">
                <svg lucidePlus></svg>
                New event
            </button>
        </ng-template>
        <ng-template #sidebar>
            <div
                fuiCalendarSidebar
                [date]="anchor()"
                [visible]="visible()"
                (dateChange)="pickDate($event)"
                (visibleChange)="toggle($event.calendarId, $event.visible)"
            >
                @if (!narrow()) {
                    <ng-container [ngTemplateOutlet]="newEvent" />
                }
            </div>
        </ng-template>
    `,
})
export class Scheduling02 {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn(
            "palette-surface @container flex h-full min-h-0 w-full flex-col gap-4 bg-palette-base p-4 text-palette-contrast sm:p-6",
            this.userClass(),
        ),
    );
    protected readonly header =
        "flex flex-wrap items-center justify-between gap-3";
    protected readonly intro = "flex min-w-0 flex-col gap-1";
    protected readonly titleClass = "outline-none";
    protected readonly secondary = "text-sm text-palette-accent/85";
    protected readonly actions = "flex flex-wrap gap-2";
    protected readonly columns = "flex min-h-0 flex-1 gap-6";
    protected readonly aside = "flex w-64 shrink-0 flex-col overflow-y-auto";
    protected readonly mainClass = "flex min-h-0 min-w-0 flex-1 flex-col";
    protected readonly srOnly = "sr-only";
    protected readonly primary = "palette-neutral";
    protected readonly calendarCount = CALENDARS.length;

    // Untyped: the Provider's [toastManager] takes a ToastManager<unknown>,
    // which a createToastManager<ToastData>() is not assignable to.
    protected readonly toasts = createToastManager();
    protected readonly titleId = `scheduling-02-title-${ids++}`;
    protected readonly model = createTeamCalendar();
    // The model's state, replaced on each change (React's useSyncExternalStore).
    private readonly state = signal(this.model.state);
    readonly #host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    private readonly title = viewChild.required("title", { read: ElementRef });
    private readonly main = viewChild.required("main", { read: ElementRef });
    protected readonly narrow = injectNarrow(1024);
    protected readonly compact = injectNarrow(
        640,
        () => this.main().nativeElement as HTMLElement,
    );
    protected readonly announcement = signal("");
    protected readonly drawerOpen = signal(false);
    // The event dialog: what it edits and the draft it opens with.
    protected readonly dialogOpen = signal(false);
    protected readonly editing = signal<Editing>({ kind: "new" });
    protected readonly initial = signal<EventDraft>(newDraft());
    protected readonly confirmOpen = signal(false);

    // Where the focus goes once a dialog closes: the event saved (looked
    // up when the dialog asks, so it is the element now shown), the title
    // once an event is deleted, else back to what opened the dialog. None
    // while the other dialog is open (Delete hands over to the
    // confirmation, which holds the focus).
    private opener: HTMLElement | null = null;
    private changed: { eventId: string } | "deleted" | null = null;
    protected readonly finalFocus = (): HTMLElement | null => {
        if (this.dialogOpen() || this.confirmOpen()) return null;
        const title = this.title().nativeElement as HTMLElement;
        const target = this.changed;
        if (target === "deleted") return title;
        if (target) {
            return (
                this.#host.querySelector<HTMLElement>(
                    `[data-event-id="${CSS.escape(target.eventId)}"]`,
                ) ?? title
            );
        }
        return this.opener;
    };

    protected readonly visible = computed(() =>
        Object.fromEntries(
            this.state().calendars.map((calendar) => [
                calendar.id,
                calendar.visible !== false,
            ]),
        ),
    );
    protected readonly anchor = computed(() =>
        parseDate(this.state().view.anchorDate),
    );
    protected readonly recurring = computed(() => {
        const editing = this.editing();
        return editing.kind === "edit" && editing.recurring;
    });
    protected readonly editedTitle = computed(() => {
        const editing = this.editing();
        // Read again on each change of the model's.
        this.state();
        return editing.kind === "edit"
            ? titleOf(this.model, editing.occurrenceId)
            : "";
    });

    constructor() {
        const unsubscribe = this.model.subscribe(() =>
            this.state.set(this.model.state),
        );
        inject(DestroyRef).onDestroy(unsubscribe);

        // The view follows the block's width until the reader picks one: a
        // week beside the side panel, a day without it, the list on a phone.
        let autoView: ViewType = "week";
        effect(() => {
            const compact = this.compact();
            const narrow = this.narrow();
            untracked(() => {
                const current = this.model.state.view.type;
                if (current !== autoView) return;
                const next = compact ? "list" : narrow ? "day" : "week";
                autoView = next;
                if (current !== next)
                    this.model.run("view.set", { type: next });
            });
        });
    }

    private done(heading: string, description: string): void {
        this.toasts.add({
            title: heading,
            description,
            data: { icon: LucideCircleCheck, palette: "palette-green" },
        });
    }

    private openDialog(next: Editing, draft: EventDraft): void {
        this.opener =
            document.activeElement instanceof HTMLElement
                ? document.activeElement
                : null;
        this.changed = null;
        this.editing.set(next);
        this.initial.set(draft);
        this.drawerOpen.set(false);
        this.dialogOpen.set(true);
    }

    private goTo(date: PlainDate): void {
        this.model.run("view.go-to", { date: isoDate(date) });
    }

    protected newEventClick(): void {
        this.openDialog({ kind: "new" }, newDraft());
    }

    protected pickDate(date: PlainDate): void {
        this.goTo(date);
        this.drawerOpen.set(false);
    }

    protected toggle(calendarId: string, show: boolean): void {
        this.model.run("calendar.set-visible", { calendarId, visible: show });
        const name =
            CALENDARS.find((calendar) => calendar.id === calendarId)?.title ??
            "The calendar";
        this.announcement.set(`${name} ${show ? "shown" : "hidden"}.`);
    }

    protected confirmDelete(): void {
        this.dialogOpen.set(false);
        this.confirmOpen.set(true);
    }

    // Saves the dialog's draft: an error's message when the calendar
    // refuses it (a series stays all day or timed). A function input of the
    // dialog's: it answers.
    protected readonly save = (draft: EventDraft): string | null => {
        const span = spanOfDraft(draft);
        if (!span || !draft.dates) return "Pick the event's days.";
        const rule = ruleOf(draft);
        const fields = {
            title: draft.title.trim(),
            calendarId: draft.calendarId,
            ...span,
        };
        const editing = this.editing();
        let result: CommandResult<unknown>;
        let eventId: string;
        if (editing.kind === "new") {
            const added = this.model.run("event.add", {
                ...fields,
                ...(rule ? { recurrence: { rule } } : {}),
            });
            result = added;
            eventId = added.ok ? added.value.eventId : "";
        } else {
            const occurrence = this.model.get("occurrence-by", {
                id: editing.occurrenceId,
            });
            const event =
                occurrence &&
                this.model.get("event-by", { id: occurrence.eventId });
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
            result = this.model.run("batch", { commands });
        }
        if (!result.ok) {
            return result.error.path?.endsWith("/allDay")
                ? "A repeating event stays all day or timed. Set Repeat to “Does not repeat” to change it."
                : `The calendar refused it: ${result.error.message}.`;
        }
        this.goTo(draft.dates.start);
        this.changed = { eventId };
        this.dialogOpen.set(false);
        this.done(
            editing.kind === "new" ? "Event created" : "Event updated",
            `${fields.title}, ${whenOf(span)}.`,
        );
        return null;
    };

    protected remove(scope: DeleteScope): void {
        const editing = this.editing();
        if (editing.kind !== "edit") return;
        const occurrence = this.model.get("occurrence-by", {
            id: editing.occurrenceId,
        });
        if (!occurrence) return;
        const name = titleOf(this.model, editing.occurrenceId);
        const result = this.model.run(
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
        this.changed = "deleted";
        this.confirmOpen.set(false);
        this.done(
            editing.recurring && scope === "all"
                ? "Series deleted"
                : "Event deleted",
            editing.recurring && scope === "all"
                ? `Every “${name}” was removed.`
                : `${name}, ${whenOf(occurrence)}, was removed.`,
        );
    }

    // The engine's gestures.
    protected select(event: CalendarEngineEventOf<"select">): void {
        this.model.run("selection.clear", {});
        this.openDialog({ kind: "new" }, newDraft(event.range));
    }

    protected eventClick(event: CalendarEngineEventOf<"event-click">): void {
        const draft = draftOf(this.model, event.occurrenceId);
        if (!draft) return;
        this.openDialog(
            {
                kind: "edit",
                occurrenceId: event.occurrenceId,
                recurring: this.model.is("event-recurring", {
                    eventId: event.eventId,
                }),
            },
            draft,
        );
    }

    protected eventDrop(event: CalendarEngineEventOf<"drop">): void {
        const name =
            this.model.get("event-by", { id: event.eventId })?.title ??
            "The event";
        const moved = event.kind === "move";
        this.announcement.set("");
        this.done(
            moved ? "Event moved" : "Event resized",
            `${name}, ${whenOf(event)}.`,
        );
    }

    protected announce({
        announcement,
    }: CalendarEngineEventOf<"announce">): void {
        const name = (occurrenceId: string | null) =>
            occurrenceId ? titleOf(this.model, occurrenceId) : "The event";
        switch (announcement.kind) {
            case "grab":
                this.announcement.set(
                    `${name(announcement.occurrenceId)} grabbed. The arrows move it, Shift and the arrows resize it, Enter drops it, Escape cancels.`,
                );
                break;
            case "drag-over":
                this.announcement.set(
                    announcement.preview
                        ? whenOf(announcement.preview)
                        : "It cannot go there.",
                );
                break;
            case "drag-cancel":
                this.announcement.set(
                    `${name(announcement.occurrenceId)} was not moved.`,
                );
                break;
            default:
                break;
        }
    }
}
