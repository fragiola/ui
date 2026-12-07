import {
    afterNextRender,
    Component,
    computed,
    Injector,
    inject,
    input,
    linkedSignal,
    output,
} from "@angular/core";
import { LucideTrash2 } from "@lucide/angular";
import { CLICKABLE } from "#/atoms/clickable";
import { ATOMS_FIELDS } from "#/atoms/fields";
import { TEXT } from "#/atoms/text";
import {
    CALENDARS,
    type DraftErrors,
    draftErrors,
    type EventDraft,
    formatDay,
    REPEATS,
} from "#/blocks/scheduling-02/data";
import { DATE_RANGE_PICKER } from "#/ui/date-range-picker";
import { DIALOG } from "#/ui/dialog";
import { FIELD } from "#/ui/field";
import { Form } from "#/ui/form";
import { RANGE_CALENDAR } from "#/ui/range-calendar";
import { SELECT } from "#/ui/select";
import { SWITCH } from "#/ui/switch";
import { TIME_RANGE_FIELD } from "#/ui/time-range-field";

// Fragiola Primitives' Select takes its items as a list (React's takes a map).
const CALENDAR_ITEMS = CALENDARS.map((calendar) => ({
    value: calendar.id,
    label: calendar.title,
}));
const REPEAT_ITEMS = [
    ...REPEATS.map((repeat) => ({ value: repeat.id, label: repeat.label })),
    { value: "custom", label: "Custom rule" },
];

/** What the dialog edits: a new event, or an occurrence of one. */
export type Editing =
    | { kind: "new" }
    | { kind: "edit"; occurrenceId: string; recurring: boolean };

type Dates = NonNullable<EventDraft["dates"]>;

const sameDay = (dates: Dates) =>
    dates.start.year === dates.end.year &&
    dates.start.month === dates.end.month &&
    dates.start.day === dates.end.day;

/** React's useId: the ids of the dialog's labels and controls, per dialog. */
let ids = 0;

// The event dialog: a new event's or an existing one's title, calendar,
// all-day switch, days (a range picker: one day or several), times (a time
// range on the first and the last day, unless all day) and repeat. Saving
// checks the draft (a message under each field, the focus on the first
// problem), then hands it to `save` (a function input: it answers, as
// React's `onSave`), which may still refuse it with the calendar's own
// reason (`form`). An existing event also has Delete (`(delete)`), which
// hands over to the confirmation. Controlled (`open`, `(openChange)`): New
// event, a selected range and a click on an event open it with their draft
// (`initial`). `finalFocus`, where the focus goes once it has closed, is
// asked when the closing completes (`openChangeComplete`). A component that
// renders the dialog (`contents`).
@Component({
    selector: "[fuiEventDialog]",
    imports: [
        LucideTrash2,
        CLICKABLE,
        ATOMS_FIELDS,
        TEXT,
        DATE_RANGE_PICKER,
        DIALOG,
        FIELD,
        Form,
        RANGE_CALENDAR,
        SELECT,
        SWITCH,
        TIME_RANGE_FIELD,
    ],
    host: { class: "contents" },
    template: `
        <ng-container
            fuiDialogRoot
            [open]="open()"
            (openChange)="openChange.emit($event)"
            (openChangeComplete)="settled($event)"
        >
            <ng-template fuiDialogPortal>
                <div fuiDialogBackdrop></div>
                <div fuiDialogContent>
                    <form fuiForm novalidate [class]="bare" (submit)="submit($event)">
                        <div fuiDialogHeader>
                            <h2 fuiDialogTitle>{{ isNew() ? "New event" : "Edit event" }}</h2>
                            <p fuiDialogDescription>{{ description() }}</p>
                        </div>
                        <div fuiDialogBody [class]="stack">
                            <div fuiFieldRoot [invalid]="!!errors().title">
                                <label fuiFieldLabel>Title</label>
                                <div fuiFieldRow>
                                    <div fuiFieldBody>
                                        <input
                                            fuiInput
                                            name="title"
                                            data-field="title"
                                            autocomplete="off"
                                            placeholder="Add a title"
                                            [value]="draft().title"
                                            (valueChange)="change({ title: $event }, ['title'])"
                                        />
                                    </div>
                                </div>
                                @if (errors().title; as error) {
                                    <span *fuiFieldError="true">{{ error }}</span>
                                }
                            </div>
                            <div fuiFieldRoot>
                                <label fuiFieldLabel [id]="id + '-calendar'">Calendar</label>
                                <ng-container
                                    fuiSelectRoot
                                    [items]="calendarItems"
                                    [value]="draft().calendarId"
                                    (valueChange)="change({ calendarId: string($event) }, [])"
                                >
                                    <button fuiSelectTrigger [attr.aria-labelledby]="id + '-calendar'" [class]="full">
                                        <span fuiSelectValue></span>
                                    </button>
                                    <ng-template fuiSelectContent>
                                        @for (calendar of calendars; track calendar.id) {
                                            <div fuiSelectItem [value]="calendar.id">
                                                <span aria-hidden="true" [class]="dot(calendar.palette)"></span>{{ calendar.title }}
                                            </div>
                                        }
                                    </ng-template>
                                </ng-container>
                            </div>
                            <div fuiFieldChoiceRoot>
                                <button
                                    fuiSwitchRoot
                                    [id]="id + '-all-day'"
                                    [checked]="draft().allDay"
                                    (checkedChange)="change({ allDay: $event }, ['times'])"
                                >
                                    <span fuiSwitchThumb></span>
                                </button>
                                <label fuiFieldLabel [for]="id + '-all-day'">All day</label>
                            </div>
                            <div fuiFieldRoot [invalid]="!!errors().dates">
                                <label fuiFieldLabel [id]="id + '-dates'">Days</label>
                                <ng-container
                                    fuiDateRangePickerRoot
                                    [value]="draft().dates"
                                    (valueChange)="change({ dates: $event }, ['dates', 'times'])"
                                >
                                    <button
                                        fuiDateRangePickerTrigger
                                        [id]="id + '-dates-trigger'"
                                        data-field="dates"
                                        [attr.aria-labelledby]="id + '-dates ' + id + '-dates-trigger'"
                                    >
                                        @if (draft().dates; as dates) {
                                            {{ days(dates) }}
                                        } @else {
                                            <span [class]="secondary">Pick the days</span>
                                        }
                                    </button>
                                    <ng-template fuiDateRangePickerContent aria-label="Choose the days">
                                        <div fuiRangeCalendarTemplateSimple [firstDayOfWeek]="1"></div>
                                    </ng-template>
                                </ng-container>
                                @if (errors().dates; as error) {
                                    <span *fuiFieldError="true">{{ error }}</span>
                                }
                            </div>
                            @if (!draft().allDay) {
                                <div fuiFieldRoot [invalid]="!!errors().times">
                                    <label fuiFieldLabel [id]="id + '-times'">Time</label>
                                    <div fuiFieldRow>
                                        <div
                                            fuiTimeRangeFieldRoot
                                            [value]="draft().times"
                                            (valueChange)="change({ times: $event }, ['times'])"
                                        >
                                            <div
                                                fuiTimeRangeFieldInput
                                                range="start"
                                                [id]="id + '-starts'"
                                                data-field="times"
                                                aria-label="Starts"
                                                [attr.aria-labelledby]="id + '-times ' + id + '-starts'"
                                            ></div>
                                            <span fuiTimeRangeFieldSeparator></span>
                                            <div
                                                fuiTimeRangeFieldInput
                                                range="end"
                                                [id]="id + '-ends'"
                                                aria-label="Ends"
                                                [attr.aria-labelledby]="id + '-times ' + id + '-ends'"
                                            ></div>
                                        </div>
                                    </div>
                                    @if (errors().times; as error) {
                                        <span *fuiFieldError="true">{{ error }}</span>
                                    }
                                </div>
                            }
                            <div fuiFieldRoot>
                                <label fuiFieldLabel [id]="id + '-repeat'">Repeat</label>
                                <ng-container
                                    fuiSelectRoot
                                    [items]="repeatItems"
                                    [value]="draft().repeat"
                                    (valueChange)="changeRepeat($event)"
                                >
                                    <button fuiSelectTrigger [attr.aria-labelledby]="id + '-repeat'" [class]="full">
                                        <span fuiSelectValue></span>
                                    </button>
                                    <ng-template fuiSelectContent>
                                        @for (repeat of repeats; track repeat.id) {
                                            <div fuiSelectItem [value]="repeat.id">{{ repeat.label }}</div>
                                        }
                                        @if (draft().rule && draft().repeat === "custom") {
                                            <div fuiSelectItem value="custom">Custom rule</div>
                                        }
                                    </ng-template>
                                </ng-container>
                            </div>
                            @if (errors().form; as error) {
                                <span fuiTextError data-field="form" tabindex="-1" [class]="plain">{{ error }}</span>
                            }
                        </div>
                        <div fuiDialogFooter>
                            @if (!isNew()) {
                                <button fuiClickableButton variant="ghost" [class]="danger" (click)="delete.emit()">
                                    <svg lucideTrash2></svg>
                                    Delete
                                </button>
                            }
                            <button fuiDialogClose variant="outline" size="md">Cancel</button>
                            <button fuiClickableButton type="submit" [class]="primary">{{ isNew() ? "Create event" : "Save changes" }}</button>
                        </div>
                    </form>
                </div>
            </ng-template>
        </ng-container>
    `,
})
export class EventDialog {
    readonly open = input.required<boolean>();
    readonly editing = input.required<Editing>();
    /** the draft it opens with */
    readonly initial = input.required<EventDraft>();
    /** commits the draft: an error's message when the calendar refuses it */
    readonly save = input.required<(draft: EventDraft) => string | null>();
    /** where the focus goes on close, when not back to what opened it */
    readonly finalFocus = input<(() => HTMLElement | null) | undefined>(
        undefined,
    );
    readonly openChange = output<boolean>();
    readonly delete = output<void>();

    protected readonly id = `scheduling-02-event-${ids++}`;
    protected readonly calendars = CALENDARS;
    protected readonly repeats = REPEATS;
    protected readonly calendarItems = CALENDAR_ITEMS;
    protected readonly repeatItems = REPEAT_ITEMS;
    protected readonly string = String;
    protected readonly bare = "contents";
    protected readonly stack = "flex flex-col gap-4";
    protected readonly full = "w-full";
    protected readonly secondary = "text-palette-accent/85";
    protected readonly plain = "outline-none";
    protected readonly danger = "palette-danger me-auto";
    protected readonly primary = "palette-neutral";
    readonly #injector = inject(Injector);

    // A new draft each time it opens (or opens with another draft), set
    // before it renders so the first frame already shows it. Closing keeps
    // them, while the dialog leaves.
    private readonly opening = () => ({
        open: this.open(),
        initial: this.initial(),
    });
    protected readonly draft = linkedSignal<
        { open: boolean; initial: EventDraft },
        EventDraft
    >({
        source: this.opening,
        computation: ({ open, initial }, previous) =>
            open || !previous ? initial : previous.value,
    });
    protected readonly errors = linkedSignal<{ open: boolean }, DraftErrors>({
        source: this.opening,
        computation: ({ open }, previous) =>
            open || !previous ? {} : previous.value,
    });

    protected readonly isNew = computed(() => this.editing().kind === "new");
    protected readonly description = computed(() => {
        const editing = this.editing();
        if (editing.kind === "new")
            return "Add an event to one of the team's calendars.";
        return editing.recurring
            ? "This event repeats: your changes apply to the whole series."
            : "Change the event's details, or delete it.";
    });

    protected dot(palette: string): string {
        return `${palette} size-2.5 shrink-0 rounded-full bg-palette-accent`;
    }

    protected days(dates: Dates): string {
        return sameDay(dates)
            ? formatDay(dates.start)
            : `${formatDay(dates.start)} – ${formatDay(dates.end)}`;
    }

    protected change(
        patch: Partial<EventDraft>,
        cleared: (keyof DraftErrors)[],
    ): void {
        this.draft.update((current) => ({ ...current, ...patch }));
        this.errors.update((current) => {
            const next = { ...current };
            for (const key of [...cleared, "form" as const]) delete next[key];
            return next;
        });
    }

    protected changeRepeat(repeat: unknown): void {
        this.change({ repeat: String(repeat) as EventDraft["repeat"] }, []);
    }

    protected submit(event: Event): void {
        event.preventDefault();
        const form = event.currentTarget as HTMLFormElement;
        const draft = this.draft();
        const found = draftErrors(draft);
        const refused = Object.keys(found).length ? null : this.save()(draft);
        const next: DraftErrors = refused ? { form: refused } : found;
        this.errors.set(next);
        const first = (["title", "dates", "times", "form"] as const).find(
            (key) => next[key],
        );
        // Once drawn: the calendar's refusal is a message rendered now.
        if (first) {
            afterNextRender(
                () =>
                    form
                        .querySelector<HTMLElement>(`[data-field="${first}"]`)
                        ?.focus(),
                { injector: this.#injector },
            );
        }
    }

    protected settled(open: boolean): void {
        if (!open) this.finalFocus()?.()?.focus();
    }
}
