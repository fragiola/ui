"use client";

import { Trash2Icon } from "lucide-react";
import { type FormEvent, type RefObject, useId, useState } from "react";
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

const CALENDAR_ITEMS = Object.fromEntries(
    CALENDARS.map((calendar) => [calendar.id, calendar.title]),
);

/** What the dialog edits: a new event, or an occurrence of one. */
export type Editing =
    | { kind: "new" }
    | { kind: "edit"; occurrenceId: string; recurring: boolean };

// The event dialog: a new event's or an existing one's title, calendar,
// all-day switch, days (a range picker: one day or several), times (a time
// range on the first and the last day, unless all day) and repeat. Saving
// checks the draft (a message under each field, the focus on the first
// problem), then hands it to `onSave`, which may still refuse it with the
// calendar's own reason (`form`). An existing event also has Delete, which
// hands over to the confirmation. Controlled: New event, a selected range
// and a click on an event open it with their draft.
export function EventDialog({
    open,
    editing,
    initial,
    onOpenChange,
    onSave,
    onDelete,
    finalFocus,
}: {
    open: boolean;
    editing: Editing;
    /** the draft it opens with */
    initial: EventDraft;
    onOpenChange: (open: boolean) => void;
    /** commits the draft: an error's message when the calendar refuses it */
    onSave: (draft: EventDraft) => string | null;
    onDelete: () => void;
    /** where the focus goes on close, when not back to what opened it */
    finalFocus?: RefObject<HTMLElement | null> | undefined;
}) {
    const id = useId();
    const [draft, setDraft] = useState(initial);
    const [errors, setErrors] = useState<DraftErrors>({});
    // A new draft each time it opens, set while rendering so the first
    // frame already shows it.
    const [shown, setShown] = useState({ open, initial });
    if (shown.open !== open || shown.initial !== initial) {
        setShown({ open, initial });
        if (open) {
            setDraft(initial);
            setErrors({});
        }
    }

    const change = (
        patch: Partial<EventDraft>,
        cleared: (keyof DraftErrors)[],
    ) => {
        setDraft((current) => ({ ...current, ...patch }));
        setErrors((current) => {
            const next = { ...current };
            for (const key of [...cleared, "form" as const]) delete next[key];
            return next;
        });
    };

    function save(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const form = event.currentTarget;
        const found = draftErrors(draft);
        const refused = Object.keys(found).length ? null : onSave(draft);
        const next = refused ? { form: refused } : found;
        setErrors(next);
        const first = (["title", "dates", "times", "form"] as const).find(
            (key) => next[key],
        );
        if (first) {
            form.querySelector<HTMLElement>(`[data-field="${first}"]`)?.focus();
        }
    }

    const isNew = editing.kind === "new";
    const recurring = editing.kind === "edit" && editing.recurring;
    const dates = draft.dates;
    return (
        <Dialog.Root open={open} onOpenChange={onOpenChange}>
            <Dialog.Portal>
                <Dialog.Backdrop />
                <Dialog.Content finalFocus={finalFocus}>
                    <Form noValidate className="contents" onSubmit={save}>
                        <Dialog.Header>
                            <Dialog.Title>
                                {isNew ? "New event" : "Edit event"}
                            </Dialog.Title>
                            <Dialog.Description>
                                {isNew
                                    ? "Add an event to one of the team's calendars."
                                    : recurring
                                      ? "This event repeats: your changes apply to the whole series."
                                      : "Change the event's details, or delete it."}
                            </Dialog.Description>
                        </Dialog.Header>
                        <Dialog.Body className="flex flex-col gap-4">
                            <Field.Root invalid={Boolean(errors.title)}>
                                <Field.Label>Title</Field.Label>
                                <Field.Row>
                                    <Field.Body>
                                        <Input
                                            name="title"
                                            data-field="title"
                                            autoComplete="off"
                                            placeholder="Add a title"
                                            value={draft.title}
                                            onChange={(event) =>
                                                change(
                                                    {
                                                        title: event.target
                                                            .value,
                                                    },
                                                    ["title"],
                                                )
                                            }
                                        />
                                    </Field.Body>
                                </Field.Row>
                                {errors.title && (
                                    <Field.Error match>
                                        {errors.title}
                                    </Field.Error>
                                )}
                            </Field.Root>
                            <Field.Root>
                                <Field.Label id={`${id}-calendar`}>
                                    Calendar
                                </Field.Label>
                                <Select.Root
                                    items={CALENDAR_ITEMS}
                                    value={draft.calendarId}
                                    onValueChange={(calendarId) =>
                                        change(
                                            { calendarId: String(calendarId) },
                                            [],
                                        )
                                    }
                                >
                                    <Select.Trigger
                                        aria-labelledby={`${id}-calendar`}
                                        className="w-full"
                                    >
                                        <Select.Value />
                                    </Select.Trigger>
                                    <Select.Content>
                                        {CALENDARS.map((calendar) => (
                                            <Select.Item
                                                key={calendar.id}
                                                value={calendar.id}
                                            >
                                                <span
                                                    aria-hidden
                                                    className={`${calendar.palette} size-2.5 shrink-0 rounded-full bg-palette-accent`}
                                                />
                                                {calendar.title}
                                            </Select.Item>
                                        ))}
                                    </Select.Content>
                                </Select.Root>
                            </Field.Root>
                            <Field.ChoiceRoot>
                                <Switch.Root
                                    id={`${id}-all-day`}
                                    checked={draft.allDay}
                                    onCheckedChange={(allDay) =>
                                        change({ allDay }, ["times"])
                                    }
                                >
                                    <Switch.Thumb />
                                </Switch.Root>
                                <Field.Label htmlFor={`${id}-all-day`}>
                                    All day
                                </Field.Label>
                            </Field.ChoiceRoot>
                            <Field.Root invalid={Boolean(errors.dates)}>
                                <Field.Label id={`${id}-dates`}>
                                    Days
                                </Field.Label>
                                <DateRangePicker.Root
                                    value={dates}
                                    onValueChange={(next) =>
                                        change({ dates: next }, [
                                            "dates",
                                            "times",
                                        ])
                                    }
                                >
                                    <DateRangePicker.Trigger
                                        id={`${id}-dates-trigger`}
                                        data-field="dates"
                                        aria-labelledby={`${id}-dates ${id}-dates-trigger`}
                                    >
                                        {dates ? (
                                            sameDay(dates) ? (
                                                formatDay(dates.start)
                                            ) : (
                                                `${formatDay(dates.start)} – ${formatDay(dates.end)}`
                                            )
                                        ) : (
                                            <span className="text-palette-accent/85">
                                                Pick the days
                                            </span>
                                        )}
                                    </DateRangePicker.Trigger>
                                    <DateRangePicker.Content aria-label="Choose the days">
                                        <RangeCalendar.Template.Simple
                                            firstDayOfWeek={1}
                                        />
                                    </DateRangePicker.Content>
                                </DateRangePicker.Root>
                                {errors.dates && (
                                    <Field.Error match>
                                        {errors.dates}
                                    </Field.Error>
                                )}
                            </Field.Root>
                            {!draft.allDay && (
                                <Field.Root invalid={Boolean(errors.times)}>
                                    <Field.Label id={`${id}-times`}>
                                        Time
                                    </Field.Label>
                                    <Field.Row>
                                        <TimeRangeField.Root
                                            value={draft.times}
                                            onValueChange={(times) =>
                                                change({ times }, ["times"])
                                            }
                                        >
                                            <TimeRangeField.Input
                                                range="start"
                                                id={`${id}-starts`}
                                                data-field="times"
                                                aria-label="Starts"
                                                aria-labelledby={`${id}-times ${id}-starts`}
                                            />
                                            <TimeRangeField.Separator />
                                            <TimeRangeField.Input
                                                range="end"
                                                id={`${id}-ends`}
                                                aria-label="Ends"
                                                aria-labelledby={`${id}-times ${id}-ends`}
                                            />
                                        </TimeRangeField.Root>
                                    </Field.Row>
                                    {errors.times && (
                                        <Field.Error match>
                                            {errors.times}
                                        </Field.Error>
                                    )}
                                </Field.Root>
                            )}
                            <Field.Root>
                                <Field.Label id={`${id}-repeat`}>
                                    Repeat
                                </Field.Label>
                                <Select.Root
                                    items={{
                                        ...Object.fromEntries(
                                            REPEATS.map((repeat) => [
                                                repeat.id,
                                                repeat.label,
                                            ]),
                                        ),
                                        custom: "Custom rule",
                                    }}
                                    value={draft.repeat}
                                    onValueChange={(repeat) =>
                                        change(
                                            {
                                                repeat: String(
                                                    repeat,
                                                ) as EventDraft["repeat"],
                                            },
                                            [],
                                        )
                                    }
                                >
                                    <Select.Trigger
                                        aria-labelledby={`${id}-repeat`}
                                        className="w-full"
                                    >
                                        <Select.Value />
                                    </Select.Trigger>
                                    <Select.Content>
                                        {REPEATS.map((repeat) => (
                                            <Select.Item
                                                key={repeat.id}
                                                value={repeat.id}
                                            >
                                                {repeat.label}
                                            </Select.Item>
                                        ))}
                                        {draft.rule &&
                                            draft.repeat === "custom" && (
                                                <Select.Item value="custom">
                                                    Custom rule
                                                </Select.Item>
                                            )}
                                    </Select.Content>
                                </Select.Root>
                            </Field.Root>
                            {errors.form && (
                                <Text.Error
                                    data-field="form"
                                    tabIndex={-1}
                                    className="outline-none"
                                >
                                    {errors.form}
                                </Text.Error>
                            )}
                        </Dialog.Body>
                        <Dialog.Footer>
                            {!isNew && (
                                <Clickable.Button
                                    variant="ghost"
                                    className="palette-danger me-auto"
                                    onClick={onDelete}
                                >
                                    <Trash2Icon />
                                    Delete
                                </Clickable.Button>
                            )}
                            <Dialog.Close
                                render={<Clickable.Button variant="outline" />}
                            >
                                Cancel
                            </Dialog.Close>
                            <Clickable.Button
                                type="submit"
                                className="palette-neutral"
                            >
                                {isNew ? "Create event" : "Save changes"}
                            </Clickable.Button>
                        </Dialog.Footer>
                    </Form>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
}

const sameDay = (dates: NonNullable<EventDraft["dates"]>) =>
    dates.start.year === dates.end.year &&
    dates.start.month === dates.end.month &&
    dates.start.day === dates.end.day;
